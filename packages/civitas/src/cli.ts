/*
 * The civitas generator: browse the Guild and commission its personas as automatons.
 *
 *   node scripts/civitas.mjs persona list [query] [--json]
 *   node scripts/civitas.mjs persona show <id> [--json]
 *   node scripts/civitas.mjs commission <id> [--as <name>] [--scope repo|user] [--form skill|agent] [--auto] [--for <interface> [--sections <file>]] [--dry-run] [--json]
 *   node scripts/civitas.mjs roster [--outdated] [--json]      name | scope | persona@version | status | standards | folder
 *   node scripts/civitas.mjs refit <name> [--scope repo|user] [--dry-run] [--json]
 *   node scripts/civitas.mjs decommission <name> [--scope repo|user] [--dry-run] [--json]
 *
 * Common options: --root <repository root> (default: the nearest folder holding .git), --plugin-root <folder>
 * (default: the plugin this script ships in).
 *
 * stdout is the result, as text or, with --json, as JSON. Warnings go to stderr. Never prompts: the
 * caller confirms before running refit or decommission without --dry-run.
 * Exit 0 on success, 1 when the command cannot complete, 2 on bad usage.
 */

import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { readContract } from './binding.js'
import { type Context, commission, decommission, personaList, personaShow, refit, roster } from './commands.js'
import { CivitasError, UsageError } from './errors.js'
import { type Form, findRepoRoot, type Scope } from './placement.js'

const USAGE = `usage: civitas.mjs persona list [query] [--json]
       civitas.mjs persona show <id> [--json]
       civitas.mjs commission <id> [--as <name>] [--scope repo|user] [--form skill|agent] [--auto] [--for <interface> [--sections <file>]] [--dry-run] [--json]
       civitas.mjs roster [--outdated] [--json]
       civitas.mjs refit <name> [--scope repo|user] [--dry-run] [--json]
       civitas.mjs decommission <name> [--scope repo|user] [--dry-run] [--json]
common: [--root <repository root>] [--plugin-root <folder>]
`

export interface Io {
	readonly out: (text: string) => void
	readonly err: (text: string) => void
	readonly cwd: string
	readonly home: string
	readonly env: Readonly<Record<string, string | undefined>>
	/** The plugin root when `--plugin-root` is not given. */
	readonly pluginRoot: string
}

function oneOf<T extends string>(flag: string, value: string | undefined, allowed: readonly T[]): T | undefined {
	if (value === undefined) return undefined
	if (!(allowed as readonly string[]).includes(value)) {
		throw new UsageError(`${flag} must be one of ${allowed.join(', ')}, not ${value}`)
	}
	return value as T
}

function arg(positionals: string[], index: number, what: string) {
	const value = positionals[index]
	if (!value) throw new UsageError(`missing ${what}`)
	return value
}

/** Read the `--sections` file, whose text becomes the binding's sections. */
function readSections(cwd: string, file: string) {
	try {
		return readFileSync(resolve(cwd, file), 'utf8')
	} catch (error) {
		throw new CivitasError('sections-unreadable', `cannot read the --sections file: ${(error as Error).message}`)
	}
}

async function run(argv: string[], io: Io) {
	const { values, positionals } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: {
			as: { type: 'string' },
			scope: { type: 'string' },
			form: { type: 'string' },
			auto: { type: 'boolean' },
			for: { type: 'string' },
			sections: { type: 'string' },
			outdated: { type: 'boolean' },
			'dry-run': { type: 'boolean' },
			json: { type: 'boolean' },
			root: { type: 'string' },
			'plugin-root': { type: 'string' },
			help: { type: 'boolean', short: 'h' },
		},
	})
	if (values.help) {
		io.out(USAGE)
		return
	}
	const ctx: Context = {
		pluginRoot: resolve(io.cwd, values['plugin-root'] ?? io.pluginRoot),
		repoRoot: values.root ? resolve(io.cwd, values.root) : findRepoRoot(io.cwd),
		home: io.home,
		env: io.env,
	}
	const scope = oneOf<Scope>('--scope', values.scope, ['repo', 'user'])
	const dryRun = values['dry-run'] ?? false
	const print = (json: unknown, text: string) => io.out(values.json ? `${JSON.stringify(json, null, 2)}\n` : text)
	const [command, sub] = positionals

	switch (command) {
		case 'persona': {
			if (sub === 'list') {
				const result = personaList(ctx, positionals.slice(2).join(' ') || undefined)
				for (const p of result.problems) io.err(`warning: ${p.problem}\n`)
				const lines = result.personas.map((p) => `${p.id} | ${p.title} | ${p.summary}`)
				print(result, lines.length > 0 ? `${lines.join('\n')}\n` : 'no persona matched\n')
				return
			}
			if (sub === 'show') {
				const { persona, standards } = personaShow(ctx, arg(positionals, 2, 'persona id'))
				const text = [
					`id: ${persona.id}`,
					`title: ${persona.title}`,
					`version: ${persona.version}`,
					`summary: ${persona.summary}`,
					`tags: ${persona.tags.join(', ')}`,
					`standards: ${standards.map((s) => (s.shipped ? s.name : `${s.name} (not shipped)`)).join(', ')}`,
					'sources:',
					...persona.sources.map((s) => `  - ${s.url} (${s.license})`),
					'',
					persona.body,
					'',
				].join('\n')
				print({ ...persona, standards }, text)
				return
			}
			throw new UsageError('persona takes list or show')
		}
		case 'commission': {
			const id = arg(positionals, 1, 'persona id')
			if (values.sections !== undefined && values.for === undefined) throw new UsageError('--sections needs --for')
			const result = commission(ctx, id, {
				as: values.as,
				scope,
				form: oneOf<Form>('--form', values.form, ['skill', 'agent']),
				auto: values.auto,
				for: values.for === undefined ? undefined : await readContract(ctx, values.for),
				sections: values.sections === undefined ? undefined : readSections(io.cwd, values.sections),
				dryRun,
			})
			for (const w of result.warnings) io.err(`warning: ${w}\n`)
			print(
				result,
				[
					`${result.written ? 'commissioned' : 'would commission'} ${result.name} from ${result.persona}@${result.personaVersion} (${result.scope} scope, harness ${result.harness})`,
					`folder: ${result.dir}`,
					...result.files.map((f) => `  ${f}`),
					...(result.binding ? [`binding: ${result.binding.path}`] : []),
					'',
				].join('\n'),
			)
			return
		}
		case 'roster': {
			const entries = roster(ctx).filter((a) => !values.outdated || a.outdated)
			const lines = entries.map(
				(a) =>
					`${a.name} | ${a.scope} | ${a.persona}@${a.personaVersion} | ${
						a.guildVersion === null ? 'persona not in the Guild' : a.outdated ? `refit to ${a.guildVersion}` : 'current'
					} | ${a.references.join(' ') || '-'} | ${a.dir}`,
			)
			print(
				entries,
				lines.length > 0
					? `${lines.join('\n')}\n`
					: values.outdated
						? 'no automaton needs a refit\n'
						: 'no automatons commissioned\n',
			)
			return
		}
		case 'refit': {
			const result = refit(ctx, arg(positionals, 1, 'automaton name'), { ...(scope && { scope }), dryRun })
			for (const w of result.warnings) io.err(`warning: ${w}\n`)
			const head = !result.diff
				? `${result.name} is current with ${result.persona}@${result.personaVersion}`
				: `${result.written ? 'refitted' : 'would refit'} ${result.name} from ${result.persona}@${result.fromVersion} to ${result.personaVersion}`
			print(result, `${head}\nfolder: ${result.dir}\n${result.diff}`)
			return
		}
		case 'decommission': {
			const result = decommission(ctx, arg(positionals, 1, 'automaton name'), { ...(scope && { scope }), dryRun })
			for (const w of result.warnings) io.err(`warning: ${w}\n`)
			print(
				result,
				[
					`${result.removed ? 'decommissioned' : 'would decommission'} ${result.name} (${result.persona}, ${result.scope} scope)`,
					`folder: ${result.dir}`,
					...result.files.map((f) => `  ${f}`),
					...(result.binding
						? [
								`binding: ${result.binding.path}`,
								...result.binding.content
									.trimEnd()
									.split('\n')
									.map((l) => `  ${l}`),
							]
						: []),
					'',
				].join('\n'),
			)
			return
		}
		default:
			throw new UsageError(command ? `unknown command ${command}` : 'missing command')
	}
}

/** Run the CLI and return its exit code. */
export async function main(argv: string[], io: Io): Promise<number> {
	try {
		await run(argv, io)
		return 0
	} catch (error) {
		if (error instanceof UsageError || (error as { code?: string }).code?.startsWith('ERR_PARSE_ARGS')) {
			io.err(`civitas: ${(error as Error).message}\n${USAGE}`)
			return 2
		}
		if (error instanceof CivitasError) {
			io.err(`civitas: ${error.message}\n`)
			return 1
		}
		throw error
	}
}

/* The bundle lives at <plugin>/skills/guild/scripts/civitas.mjs. */
if (process.argv[1]?.endsWith('civitas.mjs')) {
	process.exitCode = await main(process.argv.slice(2), {
		out: (text) => process.stdout.write(text),
		err: (text) => process.stderr.write(text),
		cwd: process.cwd(),
		home: homedir(),
		env: process.env,
		pluginRoot: resolve(dirname(fileURLToPath(import.meta.url)), '../../..'),
	})
}
