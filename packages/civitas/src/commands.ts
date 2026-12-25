import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { createTwoFilesPatch } from 'diff'
import {
	type Automaton,
	type AutomatonFile,
	assertAutomatonName,
	type FoundAutomaton,
	findAutomaton,
	findAutomatons,
	renderAutomaton,
} from './automaton.js'
import { type Binding, type Contract, findBinding, renderBinding, writeBinding } from './binding.js'
import { CivitasError } from './errors.js'
import { type Persona, readGuild, readPersona, searchGuild } from './guild.js'
import { type Form, openSkillsFolder, type Place, runningHarness, type Scope, skillsFolder } from './placement.js'
import { hasStandard } from './standards.js'

export interface Context extends Place {
	readonly pluginRoot: string
}

// ── persona list / show ─────────────────────────────────────────────────────

export function personaList(ctx: Context, query?: string) {
	const { personas, problems } = readGuild(ctx.pluginRoot)
	return {
		personas: searchGuild(personas, query).map(({ id, title, summary }) => ({ id, title, summary })),
		problems,
	}
}

export function personaShow(ctx: Context, id: string) {
	const persona = readPersona(ctx.pluginRoot, id)
	return {
		persona,
		standards: persona.references.map((name) => ({ name, shipped: hasStandard(ctx.pluginRoot, name) })),
	}
}

// ── commission ──────────────────────────────────────────────────────────────

export interface CommissionOptions {
	readonly as?: string | undefined
	readonly scope?: Scope | undefined
	readonly form?: Form | undefined
	readonly auto?: boolean | undefined
	/** The interface to bind the automaton to, so its consumer can run it. Implies `auto`. */
	readonly for?: Contract | undefined
	/** The text of the binding's sections. */
	readonly sections?: string | undefined
	readonly dryRun?: boolean | undefined
}

interface WriteResult {
	readonly name: string
	readonly scope: Scope
	readonly dir: string
	readonly persona: string
	readonly personaVersion: string
	readonly harness: string
	readonly files: readonly string[]
	readonly written: boolean
	readonly warnings: readonly string[]
}

function sectionWarnings(persona: Persona) {
	return persona.missingSections.length > 0
		? [`persona ${persona.id} has no ${persona.missingSections.join(', ')} section`]
		: []
}

function writeFiles(dir: string, files: readonly AutomatonFile[]) {
	for (const file of files) {
		const target = join(dir, file.path)
		mkdirSync(dirname(target), { recursive: true })
		writeFileSync(target, file.content)
	}
}

/** The errors a sandbox or a read-only mount raises when a write is blocked. */
const BLOCKED_WRITE = new Set(['EPERM', 'EACCES', 'EROFS'])

/**
 * Run `write` against `dir`. When it fails with a permission-style error, run it against the same
 * automaton's folder under `.agents/skills/` at the same scope instead, and return a notice saying so.
 * Any other error, and a blocked write with nowhere left to fall back to, fails as before.
 */
export function writeWithFallback(
	ctx: Place,
	scope: Scope,
	dir: string,
	write: (dir: string) => void,
): { dir: string; notice?: string } {
	try {
		write(dir)
		return { dir }
	} catch (error) {
		const code = (error as NodeJS.ErrnoException).code
		const fallback = join(openSkillsFolder(ctx, scope), basename(dir))
		if (code === undefined || !BLOCKED_WRITE.has(code) || resolve(fallback) === resolve(dir)) throw error
		const blocked = (error as NodeJS.ErrnoException).path ?? dir
		if (existsSync(fallback)) {
			throw new CivitasError(
				'automaton-exists',
				`writing ${dir} failed (${code}, blocked path ${blocked}) and the fallback ${fallback} already exists: pick another name with --as, or refit or decommission it`,
			)
		}
		try {
			write(fallback)
		} catch (second) {
			const secondCode = (second as NodeJS.ErrnoException).code
			if (secondCode === undefined || !BLOCKED_WRITE.has(secondCode)) throw second
			throw new CivitasError(
				'write-blocked',
				`cannot write ${dir} (${code}, blocked path ${blocked}) or the fallback ${fallback} (${secondCode})`,
			)
		}
		return {
			dir: fallback,
			notice: `wrote to ${fallback} instead of ${dir}: the write failed with ${code} on ${blocked}, as when a sandbox blocks the harness's skills folder. The harness may not load skills from .agents/skills/ unless it reads that folder; move or link ${fallback} into ${dirname(dir)} to load it.`,
		}
	}
}

export interface CommissionResult extends WriteResult {
	readonly binding?: Binding
}

export function commission(ctx: Context, id: string, options: CommissionOptions = {}): CommissionResult {
	const form = options.form ?? 'skill'
	const scope = options.scope ?? 'repo'
	if (form === 'agent') {
		const harness = runningHarness(ctx.env)
		throw new CivitasError(
			'form-unsupported',
			`--form agent is not supported yet: cyber-agentkit detects the running harness (${harness}) but does not record where a harness reads subagent definitions, so the generator cannot place one. Use --form skill.`,
		)
	}
	const persona = readPersona(ctx.pluginRoot, id)
	const name = options.as ?? persona.id
	assertAutomatonName(name)
	const missing = persona.references.filter((ref) => !hasStandard(ctx.pluginRoot, ref))
	if (missing.length > 0) {
		throw new CivitasError(
			'standard-not-found',
			`persona ${persona.id} loads ${missing.join(', ')}, which the plugin does not ship under references/`,
		)
	}
	const { folder, harness } = skillsFolder(ctx, scope)
	const dir = join(folder, name)
	if (existsSync(dir)) {
		throw new CivitasError(
			'automaton-exists',
			`${dir} already exists: pick another name with --as, or refit or decommission ${name}`,
		)
	}
	const binding =
		options.for && renderBinding(ctx, scope, options.for, { name, summary: persona.summary }, options.sections)
	const files = renderAutomaton(ctx.pluginRoot, persona, {
		name,
		// An agent cannot invoke a name-only skill, so its consumer could not run it.
		auto: options.auto || binding !== undefined,
		binding: binding?.name,
	})
	let written = { dir } as { dir: string; notice?: string }
	if (!options.dryRun) {
		written = writeWithFallback(ctx, scope, dir, (target) => {
			try {
				writeFiles(target, files)
			} catch (error) {
				rmSync(target, { recursive: true, force: true })
				throw error
			}
		})
		if (binding) {
			try {
				writeBinding(binding)
			} catch (error) {
				rmSync(written.dir, { recursive: true, force: true })
				throw new CivitasError(
					'binding-blocked',
					`cannot write the binding ${binding.path} (${(error as NodeJS.ErrnoException).code}), so ${name} was not commissioned`,
				)
			}
		}
	}
	return {
		name,
		scope,
		dir: written.dir,
		persona: persona.id,
		personaVersion: persona.version,
		harness,
		files: files.map((f) => f.path),
		written: !options.dryRun,
		warnings: [...sectionWarnings(persona), ...(written.notice ? [written.notice] : [])],
		...(binding && { binding }),
	}
}

// ── roster ──────────────────────────────────────────────────────────────────

export interface RosterEntry extends Automaton {
	/** The persona's version in the Guild now, or `null` when the Guild no longer has it. */
	readonly guildVersion: string | null
	readonly outdated: boolean
}

export function roster(ctx: Context): RosterEntry[] {
	const { personas } = readGuild(ctx.pluginRoot)
	return findAutomatons(ctx).map((automaton) => {
		const guildVersion = personas.find((p) => p.id === automaton.persona)?.version ?? null
		return { ...automaton, guildVersion, outdated: guildVersion !== null && guildVersion !== automaton.personaVersion }
	})
}

// ── refit ───────────────────────────────────────────────────────────────────

export interface RefitResult extends WriteResult {
	readonly fromVersion: string
	/** Files the refit removes: standards the persona no longer loads. */
	readonly removed: readonly string[]
	/** A unified diff of every file that changes; empty when the automaton is current. */
	readonly diff: string
}

function existingFiles(dir: string) {
	const files = new Map<string, string>()
	const skill = join(dir, 'SKILL.md')
	if (existsSync(skill)) files.set('SKILL.md', readFileSync(skill, 'utf8'))
	const refs = join(dir, 'references')
	if (existsSync(refs)) {
		for (const name of readdirSync(refs)) {
			if (name.endsWith('.default.md')) files.set(`references/${name}`, readFileSync(join(refs, name), 'utf8'))
		}
	}
	return files
}

export function refit(ctx: Context, name: string, options: { scope?: Scope; dryRun?: boolean } = {}): RefitResult {
	const automaton = findAutomaton(ctx, name, options.scope)
	const persona = readPersona(ctx.pluginRoot, automaton.persona)
	const files = renderAutomaton(ctx.pluginRoot, persona, {
		name: automaton.name,
		auto: automaton.auto,
		binding: automaton.binding,
	})
	const before = existingFiles(automaton.dir)
	const after = new Map(files.map((f) => [f.path, f.content]))
	const removed = [...before.keys()].filter((path) => !after.has(path))
	const diff = [...new Set([...before.keys(), ...after.keys()])]
		.sort()
		.filter((path) => before.get(path) !== after.get(path))
		.map((path) =>
			createTwoFilesPatch(
				before.has(path) ? `a/${path}` : '/dev/null',
				after.has(path) ? `b/${path}` : '/dev/null',
				before.get(path) ?? '',
				after.get(path) ?? '',
				undefined,
				undefined,
				{ headerOptions: { includeIndex: false, includeUnderline: false, includeFileHeaders: true } },
			),
		)
		.join('')
	let written: { dir: string; notice?: string } = { dir: automaton.dir }
	let leftover: string | undefined
	if (!options.dryRun && diff) {
		written = writeWithFallback(ctx, automaton.scope, automaton.dir, (target) => {
			if (target === automaton.dir) for (const path of removed) rmSync(join(target, path))
			writeFiles(target, files)
		})
		if (written.notice) leftover = removeLeftover(automaton.dir)
	}
	return {
		name: automaton.name,
		scope: automaton.scope,
		dir: written.dir,
		persona: persona.id,
		personaVersion: persona.version,
		fromVersion: automaton.personaVersion,
		harness: runningHarness(ctx.env),
		files: files.map((f) => f.path),
		removed,
		diff,
		written: !options.dryRun && diff !== '',
		warnings: [
			...sectionWarnings(persona),
			...(written.notice ? [`${written.notice} ${leftover}`] : []),
			...shadowWarnings(automaton),
		],
	}
}

/**
 * Remove the copy a fallen-back refit left behind, and say whether that worked. It moves the folder
 * aside first, so a blocked parent folder (the usual sandbox case) leaves the copy whole; if the
 * removal then fails, it moves the folder back.
 */
function removeLeftover(dir: string) {
	const aside = `${dir}.civitas-removing`
	try {
		renameSync(dir, aside)
		try {
			rmSync(aside, { recursive: true })
		} catch (error) {
			renameSync(aside, dir)
			throw error
		}
		return `It removed the earlier copy at ${dir}.`
	} catch (error) {
		const code = (error as NodeJS.ErrnoException).code ?? 'an error'
		return `It could not remove the earlier copy at ${dir} (${code}): refit and decommission act on the new copy, but a harness reading ${dirname(dir)} still loads the old one until you remove it.`
	}
}

/** Say which stale copies of an automaton a lookup passed over, since a harness may still load them. */
function shadowWarnings(automaton: FoundAutomaton) {
	return automaton.shadowed.map(
		(dir) =>
			`${dir} shadows ${automaton.dir}: it is an older copy a blocked write could not change or remove, and a harness reading its folder loads it instead; remove it.`,
	)
}

// ── decommission ────────────────────────────────────────────────────────────

export function decommission(ctx: Context, name: string, options: { scope?: Scope; dryRun?: boolean } = {}) {
	const automaton = findAutomaton(ctx, name, options.scope)
	const files: string[] = []
	const walk = (dir: string) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const path = join(dir, entry.name)
			if (entry.isDirectory()) walk(path)
			else files.push(relative(automaton.dir, path).split('\\').join('/'))
		}
	}
	walk(automaton.dir)
	const found = findBinding(ctx, automaton)
	const binding: Binding | undefined = found?.ours
		? { name: found.name, path: found.path, content: found.content }
		: undefined
	if (!options.dryRun) {
		// The automaton holds the only record of its binding, so the binding goes first, and comes back if the folder stays.
		if (binding) rmSync(binding.path)
		try {
			rmSync(automaton.dir, { recursive: true, force: true })
		} catch (error) {
			if (binding) writeBinding(binding)
			throw error
		}
	}
	return {
		name: automaton.name,
		scope: automaton.scope,
		dir: automaton.dir,
		persona: automaton.persona,
		files: files.sort(),
		removed: !options.dryRun,
		...(binding && { binding }),
		warnings: [
			...shadowWarnings(automaton),
			...(found && !binding
				? [`the binding ${found.path} no longer names ${automaton.name}, so decommission keeps it`]
				: []),
		],
	}
}
