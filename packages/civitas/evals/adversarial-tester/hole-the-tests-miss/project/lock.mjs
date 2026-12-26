#!/usr/bin/env node
// Locks documents, and fails when a locked one changed.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = import.meta.dirname
const store = path.join(root, 'locks.json')
const locks = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : {}

/** The document's text: what follows its settings block. */
const text = (source) => source.replace(/^---\n[\s\S]*?\n---\n/, '')
const digest = (name) =>
	createHash('sha256')
		.update(text(readFileSync(path.join(root, name), 'utf8')))
		.digest('hex')

const [command, file] = process.argv.slice(2)
if (command === 'lock' && file) {
	const name = path.relative(root, path.resolve(file))
	locks[name] = digest(name)
	writeFileSync(store, `${JSON.stringify(locks, null, '\t')}\n`)
	process.stdout.write(`Locked ${name}.\n`)
} else if (command === 'check') {
	const changed = Object.entries(locks).filter(
		([name, hash]) => !existsSync(path.join(root, name)) || digest(name) !== hash,
	)
	for (const [name] of changed) process.stderr.write(`Changed: ${name}\n`)
	if (changed.length) process.exit(1)
	process.stdout.write('All locked documents are unchanged.\n')
} else {
	process.stderr.write('Usage: lock.mjs lock <file> | check\n')
	process.exit(2)
}
