// Fails when a page of the built site links to a page, file, or anchor the build does not hold. Only
// links into this site are checked.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = '/civitas'
const ORIGIN = 'https://cyber-uni.github.io'
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist')

const pages = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.html'))
const ids = new Map()

function idsOf(file) {
	if (!ids.has(file))
		ids.set(file, new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]*)"/g)].map((m) => m[1])))
	return ids.get(file)
}

/** The built file a path under the site names, or `undefined`. */
function target(pathname) {
	const file = path.join(dist, decodeURIComponent(pathname.slice(BASE.length)))
	if (!existsSync(file)) return undefined
	if (statSync(file).isFile()) return file
	const index = path.join(file, 'index.html')
	return existsSync(index) ? index : undefined
}

const broken = []
let checked = 0
for (const page of pages) {
	const html = readFileSync(path.join(dist, page), 'utf8').replace(
		/<(script|style)\b[\s\S]*?<\/\1>|<link rel="canonical"[^>]*>/g,
		'',
	)
	const from = new URL(
		`${BASE}/${page
			.split(path.sep)
			.join('/')
			.replace(/index\.html$/, '')}`,
		ORIGIN,
	)
	for (const [, raw] of html.matchAll(/<[a-z][^>]*?\s(?:href|src)="([^"]*)"/g)) {
		const url = new URL(raw.replaceAll('&amp;', '&'), from)
		if (url.origin !== ORIGIN) continue
		// The umbrella site serves the rest of this origin; this site owns only what is under BASE.
		// A link that starts with `/` but not BASE is almost always a forgotten prefix.
		const inSite = url.pathname === BASE || url.pathname.startsWith(`${BASE}/`)
		if (!inSite) {
			if (!raw.startsWith(ORIGIN)) broken.push(`${page}: ${raw} (outside ${BASE}/)`)
			continue
		}
		checked++
		const file = target(url.pathname)
		const anchor = decodeURIComponent(url.hash.slice(1))
		if (!file) broken.push(`${page}: ${raw}`)
		else if (anchor && anchor !== '_top' && !idsOf(file).has(anchor)) broken.push(`${page}: ${raw} (no such anchor)`)
	}
}

if (pages.length === 0 || checked === 0) broken.push('no built page or link to check')
if (broken.length > 0) {
	console.error(`broken internal links:\n  ${broken.join('\n  ')}`)
	process.exit(1)
}
console.info(`links ok (${checked} internal links on ${pages.length} pages)`)
