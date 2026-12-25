// Writes the persona catalog and the standards pages from packages/civitas. With --check, writes
// nothing and fails when a committed page differs, or when a mode of the guild skill has no page.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseStandard, renderPages, skillModes } from './generate-lib.mjs'

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const plugin = path.resolve(web, '../../packages/civitas')
const docs = path.join(web, 'src/content/docs')

// Read personas with the plugin's own generator, so the site and the plugin parse them the same way.
function civitas(...args) {
	const script = path.join(plugin, 'skills/guild/scripts/civitas.mjs')
	const out = execFileSync(process.execPath, [script, ...args, '--json', '--plugin-root', plugin], { encoding: 'utf8' })
	return JSON.parse(out)
}

const list = civitas('persona', 'list')
if (list.problems.length > 0) throw new Error(list.problems.map((p) => p.problem).join('\n'))
const personas = list.personas.map(({ id }) => civitas('persona', 'show', id))

const references = path.join(plugin, 'references')
const standards = readdirSync(references)
	.filter((file) => file.endsWith('.md'))
	.sort()
	.map((file) => parseStandard(file.slice(0, -3), readFileSync(path.join(references, file), 'utf8')))

const pages = renderPages(personas, standards)
const stale = ['personas', 'standards']
	.flatMap((dir) =>
		existsSync(path.join(docs, dir)) ? readdirSync(path.join(docs, dir)).map((f) => `${dir}/${f}`) : [],
	)
	.filter((file) => !pages.has(file))
const changed = [...pages].filter(([file, content]) => {
	const target = path.join(docs, file)
	return !existsSync(target) || readFileSync(target, 'utf8') !== content
})

if (process.argv.includes('--check')) {
	const problems = [...changed.map(([file]) => `out of date: ${file}`), ...stale.map((file) => `no source: ${file}`)]
	const modes = skillModes(readFileSync(path.join(plugin, 'skills/guild/SKILL.md'), 'utf8'))
	if (modes.length === 0) problems.push('found no mode in the guild skill')
	for (const mode of modes) {
		if (!existsSync(path.join(docs, `guild/modes/${mode}.md`))) problems.push(`no page for the ${mode} mode`)
	}
	if (problems.length > 0) {
		console.error(`site pages do not match the plugin (run \`pnpm site:generate\`):\n  ${problems.join('\n  ')}`)
		process.exit(1)
	}
	console.info(`site pages are current (${pages.size} generated pages, ${modes.length} modes)`)
} else {
	for (const [file, content] of changed) {
		mkdirSync(path.dirname(path.join(docs, file)), { recursive: true })
		writeFileSync(path.join(docs, file), content)
	}
	for (const file of stale) rmSync(path.join(docs, file))
	console.info(`wrote ${changed.length}, removed ${stale.length}, of ${pages.size} generated pages`)
}
