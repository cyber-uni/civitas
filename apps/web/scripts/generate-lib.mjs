// Turns what the plugin ships into the catalog and standards pages. Pure: the caller does the reading
// and writing.

import { parse } from 'yaml'

const REPO = 'https://github.com/cyber-uni/civitas'
const BASE = '/civitas'
const PREFIX = 'civitas.'

/** The page slug of a standard. Starlight drops dots from a file name, so the prefix is left out. */
function standardSlug(name) {
	return name.startsWith(PREFIX) ? name.slice(PREFIX.length) : name
}

export function parseStandard(name, text) {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
	const data = match ? parse(match[1]) : {}
	if (!data?.description) throw new Error(`reference ${name} has no description in its front matter`)
	return { name, description: String(data.description), body: text.slice(match?.[0].length ?? 0).trim() }
}

function frontmatter(data) {
	// JSON is valid YAML, so no value needs its own quoting rules.
	return `---\n${Object.entries(data)
		.map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
		.join('\n')}\n---\n`
}

function generated(from) {
	return `<!-- Generated from ${from} by apps/web/scripts/generate.mjs. Do not edit: run \`pnpm site:generate\`. -->`
}

const cell = (text) => text.replaceAll('|', '\\|')

const standardLink = (name) => `[\`${name}\`](${BASE}/standards/${standardSlug(name)}/)`

function catalogPage(personas) {
	return `${frontmatter({ title: 'Persona catalog', description: 'Every persona in the Guild.', sidebar: { order: 0, label: 'Catalog' } })}
${generated('packages/civitas/guild/')}

Every persona in the Guild. [Commission](${BASE}/guild/modes/commission/) one to use it as a skill.

| Persona | What it does | Standards |
| --- | --- | --- |
${personas
	.map(
		(p) =>
			`| [${cell(p.title)}](${BASE}/personas/${p.id}/) | ${cell(p.summary)} | ${p.references.map(standardLink).join('<br />') || 'none'} |`,
	)
	.join('\n')}
`
}

function personaPage(persona) {
	const source = `packages/civitas/guild/${persona.id}/persona.md`
	const sources = persona.sources.length
		? `Collected from:\n\n${persona.sources.map((s) => `- [${new URL(s.url).pathname.slice(1).split('/').slice(0, 2).join('/')}: ${s.url.split('/').pop()}](${s.url}) (${s.license})`).join('\n')}`
		: 'Written for civitas, with nothing collected from the web.'
	return `${frontmatter({ title: persona.title, description: persona.summary, editUrl: `${REPO}/edit/main/${source}` })}
${generated(source)}

${persona.summary}

| | |
| --- | --- |
| **Id** | \`${persona.id}\` |
| **Version** | ${persona.version} |
| **Tags** | ${persona.tags.join(', ') || 'none'} |
| **Standards** | ${persona.references.map(standardLink).join(', ') || 'none'} |

Ask the [\`guild\` skill](${BASE}/guild/modes/) to "commission the ${persona.title.toLowerCase()}", or run the generator:

\`\`\`sh
node <plugin>/skills/guild/scripts/civitas.mjs commission ${persona.id}
\`\`\`

The text below is the persona as the automaton receives it.

${persona.body}

## Sources

${sources}
`
}

function standardsPage(standards, personas) {
	return `${frontmatter({ title: 'Standards', description: 'Every standard the personas load.', sidebar: { order: 0, label: 'All standards' } })}
${generated('packages/civitas/references/')}

The references the personas load. Each name is shared: [customize](${BASE}/guild/customize/) one once, and every
persona that loads it follows.

| Standard | Covers | Loaded by |
| --- | --- | --- |
${standards.map((s) => `| ${standardLink(s.name)} | ${cell(s.description)} | ${loaders(s.name, personas)} |`).join('\n')}
`
}

function loaders(name, personas) {
	return (
		personas
			.filter((p) => p.references.includes(name))
			.map((p) => `[${p.title}](${BASE}/personas/${p.id}/)`)
			.join(', ') || 'no persona'
	)
}

function standardPage(standard, personas) {
	const source = `packages/civitas/references/${standard.name}.md`
	return `${frontmatter({ title: standard.name, description: standard.description, editUrl: `${REPO}/edit/main/${source}` })}
${generated(source)}

${standard.description}

**Loaded by:** ${loaders(standard.name, personas)}

This is the default the plugin ships. To change it, [customize it](${BASE}/guild/customize/) in your repository or
user folder; a section you write under the same heading replaces the one here.

${standard.body}
`
}

/** Every generated page, keyed by its path under `src/content/docs/`. */
export function renderPages(personas, standards) {
	for (const persona of personas) {
		const missing = persona.references.filter((name) => !standards.some((s) => s.name === name))
		if (missing.length > 0) throw new Error(`persona ${persona.id} loads ${missing.join(', ')}, which is not shipped`)
	}
	return new Map([
		['personas/index.md', catalogPage(personas)],
		...personas.map((p) => [`personas/${p.id}.md`, personaPage(p)]),
		['standards/index.md', standardsPage(standards, personas)],
		...standards.map((s) => [`standards/${standardSlug(s.name)}.md`, standardPage(s, personas)]),
	])
}

/** The modes the `guild` skill lists in its table. */
export function skillModes(skill) {
	return [...skill.matchAll(/^\| *([a-z-]+) *\|.*\]\(references\/\1\.md\) *\|$/gm)].map((match) => match[1])
}
