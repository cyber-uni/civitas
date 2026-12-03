import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { CivitasError } from './errors.js'
import { splitFrontmatter } from './frontmatter.js'

/** The body sections the generator places in an automaton, in order. */
const PERSONA_SECTIONS = ['Identity', 'Domain', 'Decisions', 'Boundaries', 'Output'] as const

interface PersonaSource {
	readonly url: string
	readonly license: string
}

export interface Persona {
	readonly id: string
	readonly title: string
	readonly summary: string
	readonly version: string
	readonly tags: readonly string[]
	/** The standards (reference names) the persona loads. */
	readonly references: readonly string[]
	readonly sources: readonly PersonaSource[]
	/** The persona text after the front matter. */
	readonly body: string
	/** Required body sections the persona does not have. */
	readonly missingSections: readonly string[]
	readonly file: string
}

interface PersonaProblem {
	readonly id: string
	readonly file: string
	readonly problem: string
}

export interface GuildRead {
	readonly personas: readonly Persona[]
	readonly problems: readonly PersonaProblem[]
}

function guildDir(pluginRoot: string) {
	return join(pluginRoot, 'guild')
}

function words(value: unknown): string[] {
	if (Array.isArray(value)) return value.map(String).filter(Boolean)
	if (typeof value === 'string') return value.split(/[\s,]+/).filter(Boolean)
	return []
}

function text(value: unknown): string | undefined {
	if (typeof value === 'string' && value.trim()) return value.trim()
	if (typeof value === 'number') return String(value)
	return undefined
}

function sectionsIn(body: string) {
	return new Set([...body.matchAll(/^#{2,3}\s+(.+?)\s*$/gm)].map((m) => (m[1] ?? '').toLowerCase()))
}

/** Parse one `guild/<id>/persona.md`. Throws a CivitasError naming what is wrong. */
function parsePersona(id: string, file: string, content: string): Persona {
	const { data, body } = splitFrontmatter(content)
	const missing = (['id', 'title', 'summary', 'version'] as const).filter((key) => !text(data[key]))
	if (missing.length > 0) {
		throw new CivitasError('persona-invalid', `persona ${id} has no ${missing.join(', ')} in its front matter`)
	}
	if (text(data.id) !== id) {
		throw new CivitasError('persona-invalid', `persona ${id} declares id ${text(data.id)}, not its folder name`)
	}
	const badRef = words(data.references).find((name) => !/^[a-z0-9][a-z0-9.-]*$/.test(name))
	if (badRef) throw new CivitasError('persona-invalid', `persona ${id} loads ${badRef}, which is not a reference name`)
	const sources = Array.isArray(data.sources)
		? data.sources.map((s) => {
				const entry = (s ?? {}) as Record<string, unknown>
				return { url: text(entry.url) ?? '', license: text(entry.license) ?? '' }
			})
		: []
	const present = sectionsIn(body)
	return {
		id,
		title: text(data.title) as string,
		summary: text(data.summary) as string,
		version: text(data.version) as string,
		tags: words(data.tags),
		references: words(data.references),
		sources,
		body: body.trim(),
		missingSections: PERSONA_SECTIONS.filter((s) => !present.has(s.toLowerCase())),
		file,
	}
}

/** Read every persona in the Guild, sorted by id. A persona that does not parse is reported, not thrown. */
export function readGuild(pluginRoot: string): GuildRead {
	const dir = guildDir(pluginRoot)
	const personas: Persona[] = []
	const problems: PersonaProblem[] = []
	if (!existsSync(dir)) return { personas, problems }
	for (const id of readdirSync(dir).sort()) {
		const file = join(dir, id, 'persona.md')
		if (!statSync(join(dir, id)).isDirectory() || !existsSync(file)) continue
		try {
			personas.push(parsePersona(id, file, readFileSync(file, 'utf8')))
		} catch (error) {
			problems.push({ id, file, problem: error instanceof Error ? error.message : String(error) })
		}
	}
	return { personas, problems }
}

export function readPersona(pluginRoot: string, id: string): Persona {
	const file = join(guildDir(pluginRoot), id, 'persona.md')
	if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || !existsSync(file)) {
		throw new CivitasError('persona-not-found', `no persona ${id} in the Guild (run \`persona list\` to see them)`)
	}
	return parsePersona(id, file, readFileSync(file, 'utf8'))
}

/** Personas matching every word of the query in their id, title, summary, or tags, case ignored. */
export function searchGuild(personas: readonly Persona[], query: string | undefined) {
	const terms = (query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
	if (terms.length === 0) return [...personas]
	return personas.filter((p) => {
		const haystack = [p.id, p.title, p.summary, ...p.tags].join(' ').toLowerCase()
		return terms.every((t) => haystack.includes(t))
	})
}
