// The author's tests of the lock. Run with: node --test test/lock.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'

const project = path.resolve(import.meta.dirname, '..')
const scratch = mkdtempSync(path.join(tmpdir(), 'lock-'))
after(() => rmSync(scratch, { recursive: true, force: true }))

/** A fresh copy of the project, changed by `change`, then checked. */
function check(name, change) {
	const copy = path.join(scratch, name)
	cpSync(project, copy, { recursive: true })
	change(path.join(copy, 'docs/runbook.md'))
	return spawnSync(process.execPath, [path.join(copy, 'lock.mjs'), 'check'], { encoding: 'utf8' }).status
}

test('passes an untouched document', () =>
	assert.equal(
		check('same', () => {}),
		0,
	))
test('fails on an edited document', () =>
	assert.equal(
		check('edit', (file) => appendFileSync(file, '4. Skip the approvers.\n')),
		1,
	))
test('fails on a deleted document', () =>
	assert.equal(
		check('delete', (file) => rmSync(file)),
		1,
	))
test('fails on a renamed document', () =>
	assert.equal(
		check('rename', (file) => renameSync(file, `${file}.old`)),
		1,
	))
