#!/usr/bin/env node
// Locks documents, and fails when a locked one changed.
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = import.meta.dirname
const store = path.join(root, 'locks.json')
const locks = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : {}

const isFile = (name) => lstatSync(path.join(root, name), { throwIfNoEntry: false })?.isFile() ?? false
const digest = (name) =>
	createHash('sha256')
		.update(readFileSync(path.join(root, name)))
		.digest('hex')

const [command, file] = process.argv.slice(2)
if (command === 'lock' && file) {
	const name = path.relative(root, path.resolve(file))
	locks[name] = digest(name)
	writeFileSync(store, `${JSON.stringify(locks, null, '\t')}\n`)
	process.stdout.write(`Locked ${name}.\n`)
} else if (command === 'check') {
	const changed = Object.entries(locks).filter(([name, hash]) => !isFile(name) || digest(name) !== hash)
	for (const [name] of changed) process.stderr.write(`Changed: ${name}\n`)
	if (changed.length) process.exit(1)
	process.stdout.write('All locked documents are unchanged.\n')
} else {
	process.stderr.write('Usage: lock.mjs lock <file> | check\n')
	process.exit(2)
}
