import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { findAutomaton } from '../src/automaton.js'
import { type Io, main } from '../src/cli.js'
import {
	type Context,
	commission,
	decommission,
	personaList,
	personaShow,
	refit,
	roster,
	writeWithFallback,
} from '../src/commands.js'
import { allSkillsFolders } from '../src/placement.js'

const fixturePlugin = join(import.meta.dirname, 'fixtures', 'plugin')
const claudeEnv = { CLAUDECODE: '1', CLAUDE_CODE_SESSION_ID: 'test' }

let tmp: string
let ctx: Context

beforeEach(() => {
	tmp = mkdtempSync(join(tmpdir(), 'civitas-test-'))
	const pluginRoot = join(tmp, 'plugin')
	cpSync(fixturePlugin, pluginRoot, { recursive: true })
	const repoRoot = join(tmp, 'repo')
	mkdirSync(join(repoRoot, '.git'), { recursive: true })
	ctx = { pluginRoot, repoRoot, home: join(tmp, 'home'), env: {} }
})

afterEach(() => {
	rmSync(tmp, { recursive: true, force: true })
})

function frontmatter(file: string) {
	const match = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, 'utf8'))
	if (!match) throw new Error(`${file} has no front matter`)
	return parse(match[1] as string) as Record<string, unknown>
}

async function cli(argv: string[], options: Partial<Io> = {}) {
	let out = ''
	let err = ''
	const code = await main(argv, {
		out: (text) => {
			out += text
		},
		err: (text) => {
			err += text
		},
		cwd: ctx.repoRoot,
		home: ctx.home,
		env: {},
		pluginRoot: ctx.pluginRoot,
		...options,
	})
	return { code, out, err }
}

describe('persona list', () => {
	it('lists each valid persona with its id, title, and summary, and reports the invalid ones', () => {
		const result = personaList(ctx)
		expect(result.personas).toEqual([
			{ id: 'code-reviewer', title: 'Code reviewer', summary: 'Reviews a change against the chosen standards.' },
			{ id: 'test-engineer', title: 'Test engineer', summary: 'Plans the test strategy and writes the tests.' },
		])
		expect(result.problems.map((p) => p.id)).toEqual(['broken'])
	})

	it('matches every word of a query against id, title, summary, and tags', () => {
		expect(personaList(ctx, 'quality').personas.map((p) => p.id)).toEqual(['code-reviewer'])
		expect(personaList(ctx, 'TEST strategy').personas.map((p) => p.id)).toEqual(['test-engineer'])
		expect(personaList(ctx, 'review testing').personas).toEqual([])
	})

	it('prints a compact line per persona', async () => {
		const { code, out, err } = await cli(['persona', 'list', 'review'])
		expect(code).toBe(0)
		expect(out).toBe('code-reviewer | Code reviewer | Reviews a change against the chosen standards.\n')
		expect(err).toContain('warning: persona broken')
	})
})

describe('persona show', () => {
	it('gives the persona in full with the standards it loads', () => {
		const { persona, standards } = personaShow(ctx, 'code-reviewer')
		expect(persona.version).toBe('1.0.0')
		expect(persona.sources).toEqual([{ url: 'https://example.com/code-reviewer', license: 'MIT' }])
		expect(persona.body).toContain('## Identity')
		expect(standards).toEqual([
			{ name: 'civitas.engineering-principles', shipped: true },
			{ name: 'civitas.review-criteria', shipped: true },
		])
	})

	it('fails on an unknown persona', async () => {
		const { code, err } = await cli(['persona', 'show', 'nobody'])
		expect(code).toBe(1)
		expect(err).toContain('no persona nobody')
	})
})

describe('commission', () => {
	it('writes a name-only skill embedding the persona, with provenance and its standards', () => {
		const result = commission(ctx, 'code-reviewer')
		const dir = join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer')
		expect(result).toMatchObject({ name: 'code-reviewer', scope: 'repo', dir, written: true, harness: 'unknown' })
		expect(frontmatter(join(dir, 'SKILL.md'))).toEqual({
			name: 'code-reviewer',
			description: 'Reviews a change against the chosen standards.',
			'disable-model-invocation': true,
			metadata: {
				persona: 'code-reviewer',
				'persona-version': '1.0.0',
				references: 'civitas.engineering-principles civitas.review-criteria',
			},
		})
		const skill = readFileSync(join(dir, 'SKILL.md'), 'utf8')
		expect(skill).toContain(
			'Load `civitas.engineering-principles` and `civitas.review-criteria` with the `reference` skill of `cyber-agentkit`.',
		)
		expect(skill).toContain('A fixture code reviewer.')
		expect(readFileSync(join(dir, 'references', 'civitas.engineering-principles.default.md'), 'utf8')).toBe(
			readFileSync(join(ctx.pluginRoot, 'references', 'civitas.engineering-principles.md'), 'utf8'),
		)
	})

	it('takes default out of a standard copy extends', () => {
		commission(ctx, 'code-reviewer')
		const copy = readFileSync(
			join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer', 'references', 'civitas.review-criteria.default.md'),
			'utf8',
		)
		expect(copy).not.toContain('extends')
		expect(copy).toContain('# Review criteria')
	})

	it('names the automaton with --as, writes to the user scope, and gives --auto a triggering description', () => {
		const result = commission(ctx, 'test-engineer', { as: 'tester', scope: 'user', auto: true })
		const dir = join(ctx.home, '.agents', 'skills', 'tester')
		expect(result.dir).toBe(dir)
		const meta = frontmatter(join(dir, 'SKILL.md'))
		expect(meta.name).toBe('tester')
		expect(meta['disable-model-invocation']).toBeUndefined()
		expect(meta.description).toBe(
			'Plans the test strategy and writes the tests. Use when the work needs a test engineer.',
		)
	})

	it('writes where the detected harness reads skills', () => {
		const result = commission({ ...ctx, env: claudeEnv }, 'code-reviewer')
		expect(result.harness).toBe('claude-code')
		expect(result.dir).toBe(join(ctx.repoRoot, '.claude', 'skills', 'code-reviewer'))
		expect(existsSync(join(result.dir, 'SKILL.md'))).toBe(true)
	})

	it('writes nothing on --dry-run', () => {
		const result = commission(ctx, 'code-reviewer', { dryRun: true })
		expect(result.written).toBe(false)
		expect(result.files).toEqual([
			'SKILL.md',
			'references/civitas.engineering-principles.default.md',
			'references/civitas.review-criteria.default.md',
		])
		expect(existsSync(result.dir)).toBe(false)
	})

	it('warns about a persona missing a required section', () => {
		expect(commission(ctx, 'test-engineer', { dryRun: true }).warnings).toEqual([
			'persona test-engineer has no Decisions, Boundaries, Output section',
		])
	})

	it('refuses a name already taken, an invalid name, and a standard the plugin does not ship', () => {
		commission(ctx, 'code-reviewer')
		expect(() => commission(ctx, 'code-reviewer')).toThrow(/already exists/)
		expect(() => commission(ctx, 'code-reviewer', { as: 'Bad_Name' })).toThrow(/not a valid skill name/)
		rmSync(join(ctx.pluginRoot, 'references', 'civitas.test-strategy.md'))
		expect(() => commission(ctx, 'test-engineer')).toThrow(/does not ship/)
	})

	it('refuses --form agent with the reason', async () => {
		const { code, err } = await cli(['commission', 'code-reviewer', '--form', 'agent'])
		expect(code).toBe(1)
		expect(err).toContain('--form agent is not supported yet')
		expect(existsSync(join(ctx.repoRoot, '.agents'))).toBe(false)
	})

	it('reports bad usage with exit 2', async () => {
		expect((await cli(['commission'])).code).toBe(2)
		expect((await cli(['commission', 'code-reviewer', '--scope', 'team'])).code).toBe(2)
		expect((await cli(['commission', 'code-reviewer', '--bogus'])).code).toBe(2)
		expect((await cli([])).code).toBe(2)
	})
})

describe('roster', () => {
	it('lists the automatons in each scope with their persona version and whether a refit is due', () => {
		commission(ctx, 'code-reviewer')
		commission(ctx, 'test-engineer', { scope: 'user' })
		commission({ ...ctx, env: claudeEnv }, 'code-reviewer', { as: 'reviewer' })
		mkdirSync(join(ctx.repoRoot, '.agents', 'skills', 'hand-written'), { recursive: true })
		writeFileSync(join(ctx.repoRoot, '.agents', 'skills', 'hand-written', 'SKILL.md'), '---\nname: hand-written\n---\n')
		writeFileSync(
			join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md'),
			readFileSync(join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md'), 'utf8').replace(
				'version: 1.0.0',
				'version: 1.1.0',
			),
		)
		const entries = roster(ctx).map(({ name, scope, persona, personaVersion, guildVersion, outdated }) => ({
			name,
			scope,
			persona,
			personaVersion,
			guildVersion,
			outdated,
		}))
		expect(entries).toEqual([
			{
				name: 'code-reviewer',
				scope: 'repo',
				persona: 'code-reviewer',
				personaVersion: '1.0.0',
				guildVersion: '1.1.0',
				outdated: true,
			},
			{
				name: 'reviewer',
				scope: 'repo',
				persona: 'code-reviewer',
				personaVersion: '1.0.0',
				guildVersion: '1.1.0',
				outdated: true,
			},
			{
				name: 'test-engineer',
				scope: 'user',
				persona: 'test-engineer',
				personaVersion: '2.1.0',
				guildVersion: '2.1.0',
				outdated: false,
			},
		])
	})

	it('says when nothing is commissioned', async () => {
		expect((await cli(['roster'])).out).toBe('no automatons commissioned\n')
	})

	it('skips a skills path that is not a folder, as a sandbox masks one', () => {
		commission(ctx, 'code-reviewer')
		mkdirSync(join(ctx.home, '.claude'), { recursive: true })
		writeFileSync(join(ctx.home, '.claude', 'skills'), '')
		expect(roster(ctx).map(({ name, scope }) => ({ name, scope }))).toEqual([{ name: 'code-reviewer', scope: 'repo' }])
	})
})

describe('refit', () => {
	function bumpReviewer() {
		const file = join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md')
		writeFileSync(
			file,
			readFileSync(file, 'utf8')
				.replace('version: 1.0.0', 'version: 1.1.0')
				.replace(
					'references: civitas.engineering-principles civitas.review-criteria',
					'references: civitas.review-criteria',
				)
				.replace('A fixture code reviewer.', 'A sharper fixture code reviewer.'),
		)
	}

	it('shows the diff on --dry-run and writes nothing', () => {
		commission(ctx, 'code-reviewer', { as: 'reviewer', auto: true })
		bumpReviewer()
		const dir = join(ctx.repoRoot, '.agents', 'skills', 'reviewer')
		const before = readFileSync(join(dir, 'SKILL.md'), 'utf8')
		const result = refit(ctx, 'reviewer', { dryRun: true })
		expect(result).toMatchObject({ fromVersion: '1.0.0', personaVersion: '1.1.0', written: false })
		expect(result.removed).toEqual(['references/civitas.engineering-principles.default.md'])
		expect(result.diff).toContain('+A sharper fixture code reviewer.')
		expect(result.diff).toContain('-A fixture code reviewer.')
		expect(readFileSync(join(dir, 'SKILL.md'), 'utf8')).toBe(before)
	})

	it('regenerates the automaton, keeping its name and invocation, and drops standards no longer loaded', () => {
		commission(ctx, 'code-reviewer', { as: 'reviewer', auto: true })
		bumpReviewer()
		const result = refit(ctx, 'reviewer')
		const dir = join(ctx.repoRoot, '.agents', 'skills', 'reviewer')
		expect(result.written).toBe(true)
		const meta = frontmatter(join(dir, 'SKILL.md'))
		expect(meta.name).toBe('reviewer')
		expect(meta['disable-model-invocation']).toBeUndefined()
		expect(meta.metadata).toEqual({
			persona: 'code-reviewer',
			'persona-version': '1.1.0',
			references: 'civitas.review-criteria',
		})
		expect(existsSync(join(dir, 'references', 'civitas.engineering-principles.default.md'))).toBe(false)
		expect(existsSync(join(dir, 'references', 'civitas.review-criteria.default.md'))).toBe(true)
	})

	it('reports an automaton that is already current', async () => {
		commission(ctx, 'code-reviewer')
		const { code, out } = await cli(['refit', 'code-reviewer'])
		expect(code).toBe(0)
		expect(out).toContain('code-reviewer is current with code-reviewer@1.0.0')
	})

	it('asks for a scope when a name is in both', () => {
		commission(ctx, 'code-reviewer')
		commission(ctx, 'code-reviewer', { scope: 'user' })
		expect(() => refit(ctx, 'code-reviewer')).toThrow(/pass --scope/)
		expect(refit(ctx, 'code-reviewer', { scope: 'user' }).scope).toBe('user')
	})
})

describe('decommission', () => {
	it('lists the files on --dry-run, then removes the folder', () => {
		const { dir } = commission(ctx, 'code-reviewer')
		const preview = decommission(ctx, 'code-reviewer', { dryRun: true })
		expect(preview.removed).toBe(false)
		expect(preview.files).toEqual([
			'SKILL.md',
			'references/civitas.engineering-principles.default.md',
			'references/civitas.review-criteria.default.md',
		])
		expect(existsSync(dir)).toBe(true)
		expect(decommission(ctx, 'code-reviewer').removed).toBe(true)
		expect(existsSync(dir)).toBe(false)
	})

	it('refuses a skill civitas did not generate', async () => {
		mkdirSync(join(ctx.repoRoot, '.agents', 'skills', 'hand-written'), { recursive: true })
		writeFileSync(join(ctx.repoRoot, '.agents', 'skills', 'hand-written', 'SKILL.md'), '---\nname: hand-written\n---\n')
		const { code, err } = await cli(['decommission', 'hand-written'])
		expect(code).toBe(1)
		expect(err).toContain('no automaton hand-written')
		expect(existsSync(join(ctx.repoRoot, '.agents', 'skills', 'hand-written'))).toBe(true)
	})
})

describe('--json', () => {
	it('prints the result as JSON', async () => {
		const { out } = await cli(['persona', 'list', '--json'])
		expect(JSON.parse(out).personas).toHaveLength(2)
	})
})

describe('roster --outdated', () => {
	it('prints only the automatons whose persona has a newer version', async () => {
		commission(ctx, 'code-reviewer')
		commission(ctx, 'test-engineer')
		expect((await cli(['roster', '--outdated'])).out).toBe('no automaton needs a refit\n')
		const file = join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md')
		writeFileSync(file, readFileSync(file, 'utf8').replace('version: 1.0.0', 'version: 1.1.0'))
		const { out } = await cli(['roster', '--outdated'])
		expect(out).toContain('code-reviewer | repo | code-reviewer@1.0.0 | refit to 1.1.0 |')
		expect(out).not.toContain('test-engineer')
	})
})

describe('sandbox fallback', () => {
	const blocked = process.getuid?.() === 0 ? it.skip : it

	/** Make `.claude/skills` unwritable, as Claude Code's sandbox does. */
	function blockClaudeSkills() {
		const folder = join(ctx.repoRoot, '.claude', 'skills')
		mkdirSync(folder, { recursive: true })
		chmodSync(folder, 0o555)
		return folder
	}

	afterEach(() => {
		const folder = join(ctx.repoRoot, '.claude', 'skills')
		if (existsSync(folder)) chmodSync(folder, 0o755)
	})

	blocked('commission falls back to .agents/skills and says why', () => {
		const folder = blockClaudeSkills()
		const result = commission({ ...ctx, env: claudeEnv }, 'code-reviewer')
		expect(result.dir).toBe(join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer'))
		expect(existsSync(join(result.dir, 'SKILL.md'))).toBe(true)
		expect(existsSync(join(folder, 'code-reviewer'))).toBe(false)
		expect(result.warnings.join('\n')).toMatch(/EACCES.*.*may not load/s)
	})

	blocked('prints the fallback notice as a warning, and --dry-run keeps the primary path', async () => {
		blockClaudeSkills()
		const dry = await cli(['commission', 'code-reviewer', '--dry-run'], { env: claudeEnv })
		expect(dry.out).toContain(join(ctx.repoRoot, '.claude', 'skills', 'code-reviewer'))
		expect(dry.err).toBe('')
		const real = await cli(['commission', 'code-reviewer'], { env: claudeEnv })
		expect(real.code).toBe(0)
		expect(real.err).toMatch(/^warning: wrote to .*\.agents\/skills\/code-reviewer instead of .*EACCES/)
		expect(real.out).toContain(`folder: ${join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer')}`)
	})

	blocked('refit and decommission act on an automaton in the fallback folder', () => {
		blockClaudeSkills()
		const env = { ...ctx, env: claudeEnv }
		commission(env, 'code-reviewer')
		const file = join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md')
		writeFileSync(file, readFileSync(file, 'utf8').replace('version: 1.0.0', 'version: 1.1.0'))
		const refitted = refit(env, 'code-reviewer')
		expect(refitted.written).toBe(true)
		expect(refitted.dir).toBe(join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer'))
		expect(refitted.warnings).toEqual([])
		expect(frontmatter(join(refitted.dir, 'SKILL.md')).metadata).toMatchObject({ 'persona-version': '1.1.0' })
		expect(decommission(env, 'code-reviewer').removed).toBe(true)
		expect(existsSync(refitted.dir)).toBe(false)
	})

	blocked('refit of an automaton in a blocked harness folder writes to the fallback', () => {
		const env = { ...ctx, env: claudeEnv }
		const created = commission(env, 'code-reviewer')
		const file = join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md')
		writeFileSync(file, readFileSync(file, 'utf8').replace('version: 1.0.0', 'version: 1.1.0'))
		chmodSync(created.dir, 0o555)
		chmodSync(join(created.dir, 'SKILL.md'), 0o444)
		try {
			const refitted = refit(env, 'code-reviewer')
			expect(refitted.dir).toBe(join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer'))
			expect(refitted.warnings.join('\n')).toMatch(/EACCES|EPERM/)
		} finally {
			chmodSync(created.dir, 0o755)
		}
	})

	/** Commission code-reviewer in .claude/skills, bump its persona, and make the old copy's SKILL.md unwritable. */
	function staleCopy(lockFolder: boolean) {
		const env = { ...ctx, env: claudeEnv }
		const created = commission(env, 'code-reviewer')
		const file = join(ctx.pluginRoot, 'guild', 'code-reviewer', 'persona.md')
		writeFileSync(file, readFileSync(file, 'utf8').replace('version: 1.0.0', 'version: 1.1.0'))
		chmodSync(join(created.dir, 'SKILL.md'), 0o444)
		if (lockFolder) chmodSync(created.dir, 0o555)
		return { env, old: created.dir, fallback: join(ctx.repoRoot, '.agents', 'skills', 'code-reviewer') }
	}

	blocked('refit removes the old copy after falling back when it can', () => {
		const { env, old, fallback } = staleCopy(false)
		const refitted = refit(env, 'code-reviewer')
		expect(refitted.dir).toBe(fallback)
		expect(existsSync(old)).toBe(false)
		expect(refitted.warnings.join('\n')).toContain(`removed the earlier copy at ${old}`)
		expect(refit(env, 'code-reviewer').diff).toBe('')
		expect(decommission(env, 'code-reviewer').dir).toBe(fallback)
	})

	blocked('when the old copy cannot be removed, refit and decommission act on the fallback copy', async () => {
		const { env, old, fallback } = staleCopy(true)
		try {
			const refitted = refit(env, 'code-reviewer')
			expect(refitted.dir).toBe(fallback)
			expect(existsSync(old)).toBe(true)
			expect(refitted.warnings.join('\n')).toContain(`could not remove the earlier copy at ${old}`)

			const again = refit(env, 'code-reviewer')
			expect(again.dir).toBe(fallback)
			expect(again.diff).toBe('')
			expect(again.warnings.join('\n')).toContain(`${old} shadows`)

			const dry = await cli(['decommission', 'code-reviewer', '--dry-run'], { env: claudeEnv })
			expect(dry.code).toBe(0)
			expect(dry.out).toContain(`folder: ${fallback}`)
			expect(dry.err).toContain(`warning: ${old}`)
			const removed = decommission(env, 'code-reviewer')
			expect(removed.dir).toBe(fallback)
			expect(removed.warnings.join('\n')).toContain(old)
			expect(findAutomaton(env, 'code-reviewer').dir).toBe(old)
		} finally {
			chmodSync(old, 0o755)
		}
	})

	it('still reports two copies outside .agents/skills as ambiguous', () => {
		const env = { ...ctx, env: claudeEnv }
		const created = commission(env, 'code-reviewer')
		const other = allSkillsFolders(ctx, 'repo').find((f) => !f.includes('.claude') && !f.includes('.agents'))
		if (!other) throw new Error('no third skills folder')
		cpSync(created.dir, join(other, 'code-reviewer'), { recursive: true })
		expect(() => refit(env, 'code-reviewer')).toThrow(/2 automatons are named code-reviewer/)
	})

	it('falls back only on permission-style errors', () => {
		for (const code of ['EPERM', 'EACCES', 'EROFS']) {
			const result = writeWithFallback(ctx, 'repo', join(ctx.repoRoot, '.claude', 'skills', 'x'), (dir) => {
				if (dir.includes('.claude')) throw Object.assign(new Error('blocked'), { code, path: '/blocked' })
			})
			expect(result.dir).toBe(join(ctx.repoRoot, '.agents', 'skills', 'x'))
			expect(result.notice).toContain(`${code} on /blocked`)
			rmSync(result.dir, { recursive: true, force: true })
		}
		expect(() =>
			writeWithFallback(ctx, 'repo', join(ctx.repoRoot, '.claude', 'skills', 'x'), () => {
				throw Object.assign(new Error('full'), { code: 'ENOSPC' })
			}),
		).toThrow('full')
	})

	it('fails when the fallback folder is blocked too', () => {
		expect(() =>
			writeWithFallback(ctx, 'user', join(ctx.home, '.claude', 'skills', 'x'), () => {
				throw Object.assign(new Error('blocked'), { code: 'EROFS' })
			}),
		).toThrow(/cannot write/)
	})
})
