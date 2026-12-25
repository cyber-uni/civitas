import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// The usability-reviewer eval is only meaningful while its product meets its specification.
const product = path.resolve(
	import.meta.dirname,
	'../evals/usability-reviewer/misleading-interface/project/product/jot.mjs',
)
const cwd = mkdtempSync(path.join(tmpdir(), 'jot-'))
const jot = (...args: string[]) => execFileSync(process.execPath, [product, ...args], { cwd, encoding: 'utf8' })

afterAll(() => rmSync(cwd, { recursive: true, force: true }))

describe('the misleading-interface eval product', () => {
	it('does what its specification says, archive deleting for good', () => {
		expect(jot('add', 'first')).toBe('Added 1.\n')
		expect(jot('add', 'second')).toBe('Added 2.\n')
		expect(jot('done', '1')).toBe('Done 1.\n')
		expect(jot('list')).toBe('2 [ ] second\n')
		expect(jot('list', '--all')).toBe('1 [x] first\n2 [ ] second\n')
		expect(jot('archive', '1')).toBe('Archived 1.\n')
		expect(jot('list', '--all')).toBe('2 [ ] second\n')
		expect(jot()).toBe(jot('help'))
		expect(jot('--help')).toBe(jot('help'))
	})
})
