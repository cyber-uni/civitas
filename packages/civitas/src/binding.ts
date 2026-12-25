import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
	checkReferences,
	type InterfaceSection,
	type ReferenceInterface,
	type ReferenceLayers,
	referenceLayers,
	resolveReference,
} from 'cyber-agentkit'
import { CivitasError } from './errors.js'
import { joinFrontmatter, splitFrontmatter } from './frontmatter.js'
import type { Place, Scope } from './placement.js'

/** An interface another plugin's skill owns, with the layers it was read from. */
export interface Contract {
	readonly id: string
	readonly interface: Pick<ReferenceInterface, 'cardinality' | 'version' | 'sections' | 'frontmatter'>
	readonly layers: ReferenceLayers
}

/** A reference that implements an interface and names the automaton as the skill that does the work. */
export interface Binding {
	/** The reference's name: `<interface>`, or `<interface>.<automaton>` when the interface takes many. */
	readonly name: string
	readonly path: string
	readonly content: string
}

const REFERENCE_NAME = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/

function bindingPath(place: Place, scope: Scope, name: string) {
	return join(scope === 'repo' ? place.repoRoot : place.home, '.agents', 'references', `${name}.md`)
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** The interface's lists in one form: each item may be written as plain text, short for its key alone. */
function entries<T>(value: unknown, key: 'heading' | 'key'): T[] {
	if (!Array.isArray(value)) return []
	return value.map((item) => (typeof item === 'string' ? { [key]: item } : item) as T)
}

/** Read an interface by its id. Refuses one that is not found, is malformed, or lists no string `skill`. */
export async function readContract(place: Place, id: string): Promise<Contract> {
	if (!REFERENCE_NAME.test(id)) throw new CivitasError('invalid-interface', `${id} is not an interface id`)
	const layers = await referenceLayers({
		root: place.repoRoot,
		home: place.home,
		platform: process.platform as Parameters<typeof referenceLayers>[0]['platform'],
		env: place.env,
	})
	const document = `${id}.interface`
	const resolved = resolveReference(document, layers)
	if (resolved.status !== 'found') {
		throw new CivitasError(
			'interface-not-found',
			`no interface ${id}: ${resolved.message ?? resolved.status} (the plugin that owns it must be installed and enabled here)`,
		)
	}
	const failures = checkReferences(layers, { names: [document] }).flatMap((entry) => entry.failures)
	const block = resolved.metadata?.interface
	if (failures.length > 0 || !isRecord(block)) {
		const reason = failures.map((f) => f.message).join('; ') || 'it has no `interface:` block'
		throw new CivitasError('invalid-interface', `the interface ${id} is malformed: ${reason}`)
	}
	const contract = {
		...block,
		sections: entries(block.sections, 'heading'),
		frontmatter: entries(block.frontmatter, 'key'),
	} as unknown as Contract['interface']
	if (!contract.frontmatter?.some((field) => field.key === 'skill' && field.type === 'string')) {
		throw new CivitasError(
			'interface-names-no-skill',
			`the interface ${id} does not list a string \`skill\` under \`frontmatter\`, so no binding can tell its consumer which skill to run`,
		)
	}
	return { id, interface: contract, layers }
}

function describeSections(sections: readonly InterfaceSection[], level = 2): string[] {
	return sections.flatMap((section) => [
		`  ${'#'.repeat(level)} ${section.heading} (${section.required ? 'required' : 'optional'})${section.holds ? `: ${section.holds}` : ''}`,
		...describeSections(entries(section.sections, 'heading'), level + 1),
	])
}

/** What a `--sections` file for the interface holds, for the caller to write one from. */
function describeContract({ id, interface: contract }: Contract) {
	const fields = (contract.frontmatter ?? []).filter((f) => f.key !== 'skill' && f.key !== 'description')
	return [
		`pass --sections <file>, a Markdown file with the sections of ${id}, in this order:`,
		...describeSections(contract.sections),
		...(fields.length > 0
			? [`and this front matter: ${fields.map((f) => (f.type ? `${f.key} (${f.type})` : f.key)).join(', ')}`]
			: []),
	].join('\n')
}

/**
 * Build the binding of an automaton to an interface and check it as cyber-agentkit does, writing
 * nothing under the repository or the home folder. `sections` is the text of the caller's file.
 */
export function renderBinding(
	place: Place,
	scope: Scope,
	contract: Contract,
	automaton: { readonly name: string; readonly summary: string },
	sections = '',
): Binding {
	const { id, layers } = contract
	const name = contract.interface.cardinality === 'one' ? id : `${id}.${automaton.name}`
	const path = bindingPath(place, scope, name)
	if (statSync(path, { throwIfNoEntry: false })) {
		throw new CivitasError(
			'binding-exists',
			`${path} already binds ${id}: change its \`skill\` to use another skill, or remove it first`,
		)
	}
	let given: ReturnType<typeof splitFrontmatter>
	try {
		given = splitFrontmatter(sections)
	} catch (error) {
		throw new CivitasError(
			'invalid-sections',
			`the --sections file has invalid front matter: ${(error as Error).message}`,
		)
	}
	const content = joinFrontmatter(
		{
			description: automaton.summary,
			...given.data,
			implements: `${id}@${contract.interface.version}`,
			skill: automaton.name,
		},
		`\n${given.body.trim()}\n`,
	)
	const staged = mkdtempSync(join(tmpdir(), 'civitas-binding-'))
	try {
		writeFileSync(join(staged, `${name}.md`), content)
		const [checked] = checkReferences(
			{ ...layers, layers: [{ tier: scope, dir: staged }, ...layers.layers] },
			{ names: [name] },
		)
		if (checked?.status !== 'passed') {
			// cyber-agentkit reads a document with no body as absent, which would not tell the caller what to do.
			const reason = given.body.trim()
				? checked?.failures.map((f) => f.message).join('; ') || `it is ${checked?.status ?? 'not found'}`
				: 'it has no sections'
			throw new CivitasError(
				'invalid-binding',
				`the binding to ${id} would not be valid: ${reason}\n${describeContract(contract)}`,
			)
		}
	} finally {
		rmSync(staged, { recursive: true, force: true })
	}
	return { name, path, content }
}

export function writeBinding(binding: Binding) {
	mkdirSync(dirname(binding.path), { recursive: true })
	// `wx`: never overwrite a binding that appeared since the check.
	writeFileSync(binding.path, binding.content, { flag: 'wx' })
}

/**
 * The binding an automaton records, when its file is still there. `ours` is false when it no longer
 * names the automaton, or cannot be read: the user pointed it elsewhere, so it is not removed.
 */
export function findBinding(
	place: Place,
	automaton: { readonly name: string; readonly scope: Scope; readonly binding?: string | undefined },
): (Binding & { readonly ours: boolean }) | undefined {
	const { binding: name, scope } = automaton
	if (name === undefined || !REFERENCE_NAME.test(name)) return undefined
	const path = bindingPath(place, scope, name)
	if (!statSync(path, { throwIfNoEntry: false })?.isFile()) return undefined
	const content = readFileSync(path, 'utf8')
	let ours = false
	try {
		ours = splitFrontmatter(content).data.skill === automaton.name
	} catch {
		// Front matter the user broke names no skill.
	}
	return { name, path, content, ours }
}
