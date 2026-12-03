import { parse, stringify } from 'yaml'

export interface Document {
	readonly data: Record<string, unknown>
	readonly body: string
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

/** Split a Markdown file into its YAML front matter and its body. A file without front matter has empty data. */
export function splitFrontmatter(text: string): Document {
	const match = FRONTMATTER.exec(text)
	if (!match) return { data: {}, body: text }
	const parsed: unknown = parse(match[1] ?? '')
	const data = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {}
	return { data, body: text.slice(match[0].length) }
}

export function joinFrontmatter(data: Record<string, unknown>, body: string): string {
	return `---\n${stringify(data, { lineWidth: 0 }).trimEnd()}\n---\n${body}`
}
