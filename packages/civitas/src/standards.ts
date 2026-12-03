import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CivitasError } from './errors.js'
import { joinFrontmatter, splitFrontmatter } from './frontmatter.js'

function standardFile(pluginRoot: string, name: string) {
	return join(pluginRoot, 'references', `${name}.md`)
}

export function hasStandard(pluginRoot: string, name: string) {
	return existsSync(standardFile(pluginRoot, name))
}

/**
 * The text of a standard's default copy for an automaton: the plugin's `references/<name>.md`, with
 * `default` taken out of `extends`, as cyber-agentkit's `reference defaults` writes a skill's copy.
 */
export function standardDefault(pluginRoot: string, name: string): string {
	const file = standardFile(pluginRoot, name)
	if (!existsSync(file)) {
		throw new CivitasError('standard-not-found', `the plugin ships no standard ${name} (expected ${file})`)
	}
	const content = readFileSync(file, 'utf8')
	const { data, body } = splitFrontmatter(content)
	if (!Array.isArray(data.extends) || !data.extends.includes('default')) return content
	const rest = data.extends.filter((step) => step !== 'default')
	const next: Record<string, unknown> = { ...data }
	if (rest.length > 0) next.extends = rest
	else delete next.extends
	return Object.keys(next).length > 0 ? joinFrontmatter(next, body) : body
}
