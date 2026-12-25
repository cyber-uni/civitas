import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { main } from '../src/cli.js'
import { splitFrontmatter } from '../src/frontmatter.js'

const fixturePlugin = join(import.meta.dirname, 'fixtures', 'plugin')

let tmp: string
let repo: string
let home: string
let refs: string

const SECTIONS = '## When\n\nA public interface changed.\n\n## Send\n\nThe diff.\n'

function declare(id: string, block: string) {
	writeFileSync(
		join(refs, `${id}.interface.md`),
		`---\ndescription: An interface.\ninterface:\n${block}---\n\n## Purpose\n\nText.\n`,
	)
}

const contract = (cardinality: string, frontmatter = '    - {key: skill, type: string}\n') =>
	`  cardinality: ${cardinality}\n  version: 2\n  frontmatter:\n${frontmatter}  sections:\n    - {heading: When, required: true, holds: When the review is due.}\n    - {heading: Send, required: true, holds: What to send.}\n    - Notes\n`

beforeEach(() => {
	tmp = mkdtempSync(join(tmpdir(), 'civitas-binding-test-'))
	cpSync(fixturePlugin, join(tmp, 'plugin'), { recursive: true })
	repo = join(tmp, 'repo')
	home = join(tmp, 'home')
	refs = join(repo, '.agents', 'references')
	mkdirSync(join(repo, '.git'), { recursive: true })
	mkdirSync(home)
	mkdirSync(refs, { recursive: true })
	declare('acme.reviews', contract('many'))
	writeFileSync(join(repo, 'sections.md'), SECTIONS)
})

afterEach(() => {
	rmSync(tmp, { recursive: true, force: true })
})

async function cli(...argv: string[]) {
	let out = ''
	let err = ''
	const code = await main(argv, {
		out: (text) => {
			out += text
		},
		err: (text) => {
			err += text
		},
		cwd: repo,
		home,
		env: {},
		pluginRoot: join(tmp, 'plugin'),
	})
	return { code, out, err }
}

const bind = (...more: string[]) =>
	cli('commission', 'code-reviewer', '--as', 'rev', '--for', 'acme.reviews', '--sections', 'sections.md', ...more)
const skillDir = () => join(repo, '.agents', 'skills', 'rev')
const bindingFile = () => join(refs, 'acme.reviews.rev.md')

describe('commission --for', () => {
	it('writes a binding naming the automaton, which an agent can invoke', async () => {
		const { code, out, err } = await bind()
		expect({ code, err }).toEqual({ code: 0, err: '' })
		expect(out).toContain(`binding: ${bindingFile()}`)
		const { data, body } = splitFrontmatter(readFileSync(bindingFile(), 'utf8'))
		expect(data).toEqual({
			description: 'Reviews a change against the chosen standards.',
			implements: 'acme.reviews@2',
			skill: 'rev',
		})
		expect(body.trim()).toBe(SECTIONS.trim())
		const skill = splitFrontmatter(readFileSync(join(skillDir(), 'SKILL.md'), 'utf8')).data
		expect(skill['disable-model-invocation']).toBeUndefined()
		expect(skill.metadata).toMatchObject({ binding: 'acme.reviews.rev' })
	})

	it('names the binding after the interface when it takes one implementation, and refuses a second', async () => {
		declare('acme.reviews', contract('one'))
		expect((await bind()).code).toBe(0)
		expect(existsSync(join(refs, 'acme.reviews.md'))).toBe(true)
		const second = await cli('commission', 'code-reviewer', '--for', 'acme.reviews', '--sections', 'sections.md')
		expect(second.code).toBe(1)
		expect(second.err).toContain('already binds acme.reviews')
		expect(existsSync(join(repo, '.agents', 'skills', 'code-reviewer'))).toBe(false)
	})

	it('writes both to the user scope', async () => {
		expect((await bind('--scope', 'user')).code).toBe(0)
		expect(existsSync(join(home, '.agents', 'references', 'acme.reviews.rev.md'))).toBe(true)
		expect(existsSync(join(home, '.agents', 'skills', 'rev'))).toBe(true)
		expect(existsSync(bindingFile())).toBe(false)
	})

	it('writes nothing on --dry-run', async () => {
		const { code, out } = await bind('--dry-run')
		expect(code).toBe(0)
		expect(out).toContain(bindingFile())
		expect(existsSync(bindingFile())).toBe(false)
		expect(existsSync(skillDir())).toBe(false)
	})

	it('lists what each section holds when a required one is missing, and writes nothing', async () => {
		const { code, err } = await cli('commission', 'code-reviewer', '--as', 'rev', '--for', 'acme.reviews')
		expect(code).toBe(1)
		expect(err).toContain('it has no sections')
		expect(err).toContain('## When (required): When the review is due.')
		expect(err).toContain('## Send (required): What to send.')
		expect(err).toContain('## Notes (optional)')
		expect(existsSync(skillDir())).toBe(false)
		expect(readdirSync(refs)).toEqual(['acme.reviews.interface.md'])
	})

	it('takes other listed front matter from the sections file, but always its own skill', async () => {
		declare('acme.reviews', contract('many', '    - {key: skill, type: string}\n    - {key: tags, type: list}\n'))
		const missing = await bind()
		expect(missing.code).toBe(1)
		expect(missing.err).toContain('tags (list)')
		writeFileSync(join(repo, 'sections.md'), `---\ntags: [ui]\nskill: other\ndescription: Mine.\n---\n${SECTIONS}`)
		expect((await bind()).code).toBe(0)
		expect(splitFrontmatter(readFileSync(bindingFile(), 'utf8')).data).toMatchObject({
			tags: ['ui'],
			skill: 'rev',
			description: 'Mine.',
		})
	})

	it.each([
		['lists no skill', '    - description\n'],
		['lists a skill that need not be a string', '    - skill\n'],
	])('refuses an interface that %s', async (_, fields) => {
		declare('acme.reviews', contract('many', fields))
		const { code, err } = await bind()
		expect(code).toBe(1)
		expect(err).toContain('does not list a string `skill`')
		expect(existsSync(skillDir())).toBe(false)
	})

	it('refuses an unknown or malformed interface, a sections file that turns the binding off, and bad usage', async () => {
		expect((await cli('commission', 'code-reviewer', '--for', 'acme.nothing')).err).toContain(
			'no interface acme.nothing',
		)
		expect((await cli('commission', 'code-reviewer', '--for', '../x')).err).toContain('not an interface id')
		declare('acme.bad', '  cardinality: some\n')
		expect((await cli('commission', 'code-reviewer', '--for', 'acme.bad')).err).toContain('malformed')
		expect((await cli('commission', 'code-reviewer', '--sections', 'sections.md')).code).toBe(2)
		writeFileSync(join(repo, 'sections.md'), `---\nmerge: remove\n---\n${SECTIONS}`)
		expect((await bind()).code).toBe(1)
		rmSync(join(repo, 'sections.md'))
		expect((await bind()).err).toContain('cannot read the --sections file')
		expect(existsSync(skillDir())).toBe(false)
	})

	it('removes the automaton again when the binding cannot be written', async () => {
		mkdirSync(join(home, '.agents'))
		writeFileSync(join(home, '.agents', 'references'), 'not a folder')
		const { code, err } = await bind('--scope', 'user')
		expect(code).toBe(1)
		expect(err).toContain('cannot write the binding')
		expect(existsSync(join(home, '.agents', 'skills', 'rev'))).toBe(false)
	})
})

describe('an automaton with a binding', () => {
	it('keeps its record of the binding through a refit', async () => {
		await bind()
		expect((await cli('refit', 'rev')).out).toContain('rev is current')
		const persona = join(tmp, 'plugin', 'guild', 'code-reviewer', 'persona.md')
		writeFileSync(persona, readFileSync(persona, 'utf8').replace('version: 1.0.0', 'version: 1.1.0'))
		expect((await cli('refit', 'rev')).code).toBe(0)
		expect(readFileSync(join(skillDir(), 'SKILL.md'), 'utf8')).toContain('binding: acme.reviews.rev')
	})

	it('shows an edited binding on a decommission dry run, then removes it', async () => {
		await bind()
		writeFileSync(bindingFile(), readFileSync(bindingFile(), 'utf8').replace('The diff.', 'The diff and the help.'))
		const dry = await cli('decommission', 'rev', '--dry-run')
		expect(dry.out).toContain(`binding: ${bindingFile()}`)
		expect(dry.out).toContain('  The diff and the help.')
		expect(existsSync(bindingFile())).toBe(true)
		expect((await cli('decommission', 'rev')).code).toBe(0)
		expect(existsSync(bindingFile())).toBe(false)
		expect(existsSync(skillDir())).toBe(false)
	})

	it.each([
		['points at another skill', (text: string) => text.replace('skill: rev', 'skill: other')],
		['has broken front matter', (text: string) => text.replace('skill: rev', 'skill: [')],
	])('keeps a binding that %s, with a warning', async (_, edit) => {
		await bind()
		writeFileSync(bindingFile(), edit(readFileSync(bindingFile(), 'utf8')))
		const { code, out, err } = await cli('decommission', 'rev')
		expect(code).toBe(0)
		expect(out).not.toContain('binding:')
		expect(err).toContain('decommission keeps it')
		expect(existsSync(bindingFile())).toBe(true)
	})

	it('decommissions when the binding is already gone', async () => {
		await bind()
		rmSync(bindingFile())
		const { code, err } = await cli('decommission', 'rev')
		expect({ code, err }).toEqual({ code: 0, err: '' })
	})

	it('removes no file outside the references folder, whatever the record says', async () => {
		await bind()
		const skill = join(skillDir(), 'SKILL.md')
		writeFileSync(join(repo, 'victim.md'), '---\nskill: rev\n---\n')
		writeFileSync(skill, readFileSync(skill, 'utf8').replace('binding: acme.reviews.rev', 'binding: ../../victim'))
		await cli('decommission', 'rev')
		expect(existsSync(join(repo, 'victim.md'))).toBe(true)
	})
})
