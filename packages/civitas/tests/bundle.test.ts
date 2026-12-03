import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const bundle = join(import.meta.dirname, '..', 'skills', 'guild', 'scripts', 'civitas.mjs')
const fixturePlugin = join(import.meta.dirname, 'fixtures', 'plugin')

describe.skipIf(!existsSync(bundle))('the bundled generator', () => {
	it('runs with node alone from any folder', () => {
		const repo = mkdtempSync(join(tmpdir(), 'civitas-bundle-'))
		try {
			mkdirSync(join(repo, '.git'))
			const env = { PATH: process.env.PATH, HOME: join(repo, 'home') }
			const out = execFileSync(process.execPath, [bundle, 'persona', 'list', '--plugin-root', fixturePlugin], {
				cwd: repo,
				env,
				encoding: 'utf8',
				stdio: ['ignore', 'pipe', 'ignore'],
			})
			expect(out).toContain('code-reviewer | Code reviewer |')
			execFileSync(process.execPath, [bundle, 'commission', 'code-reviewer', '--plugin-root', fixturePlugin], {
				cwd: repo,
				env,
				stdio: 'ignore',
			})
			expect(existsSync(join(repo, '.agents', 'skills', 'code-reviewer', 'SKILL.md'))).toBe(true)
		} finally {
			rmSync(repo, { recursive: true, force: true })
		}
	})
})
