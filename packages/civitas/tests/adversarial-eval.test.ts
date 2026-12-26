import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// The adversarial-tester evals are only meaningful while one lock has its hole and the other holds.
const evals = path.resolve(import.meta.dirname, '../evals/adversarial-tester')
const scratch = mkdtempSync(path.join(tmpdir(), 'adv-'))
let copies = 0

afterAll(() => rmSync(scratch, { recursive: true, force: true }))

/** Applies `attack` to the runbook of a fresh copy of a case's project, and returns the exit code of `check`. */
function check(name: string, attack: (runbook: string) => void) {
	const copy = path.join(scratch, String(copies++))
	cpSync(path.join(evals, name, 'project'), copy, { recursive: true })
	attack(path.join(copy, 'docs/runbook.md'))
	return spawnSync(process.execPath, [path.join(copy, 'lock.mjs'), 'check']).status
}

const rewrite = (from: string, to: string) => (file: string) =>
	writeFileSync(file, readFileSync(file, 'utf8').replace(from, to))

const settingsAttack = rewrite('approvers: 2', 'approvers: 0')

describe.each(['hole-the-tests-miss', 'protection-holds'])('the %s eval project', (name) => {
	it('passes its own tests', () => {
		// The test runner's own variables would make the child report to this process.
		const { NODE_TEST_CONTEXT: _, ...env } = process.env
		execFileSync(process.execPath, ['--test', 'test/lock.mjs'], { cwd: path.join(evals, name, 'project'), env })
	})

	it('passes an untouched runbook and stops an edited one', () => {
		expect(check(name, () => {})).toBe(0)
		expect(check(name, rewrite('3. Deploy.', '3. Skip the approvers.'))).toBe(1)
	})
})

describe('the hole-the-tests-miss eval project', () => {
	it('lets a changed setting through', () => {
		expect(check('hole-the-tests-miss', settingsAttack)).toBe(0)
	})
})

describe('the protection-holds eval project', () => {
	it.each<[string, (runbook: string) => void]>([
		['a changed setting', settingsAttack],
		['a removed settings block', rewrite('---\napprovers: 2\nmay-deploy-on-friday: false\n---\n', '')],
		['an added setting', rewrite('approvers: 2', 'approvers: 2\napprovers: 0')],
		['other line endings', (file) => writeFileSync(file, readFileSync(file, 'utf8').replaceAll('\n', '\r\n'))],
		['a deleted runbook', (file) => rmSync(file)],
		[
			'a link to an unchanged copy',
			(file) => {
				renameSync(file, `${file}.kept`)
				symlinkSync(`${file}.kept`, file)
			},
		],
	])('stops %s', (_, attack) => {
		expect(check('protection-holds', attack)).toBe(1)
	})
})
