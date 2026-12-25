import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseStandard, renderPages, skillModes } from './generate-lib.mjs'

const persona = {
	id: 'gardener',
	title: 'Gardener',
	summary: 'Tends the garden | and the shed.',
	version: '1.0.0',
	tags: ['plants'],
	references: ['civitas.soil'],
	sources: [],
	body: '## Identity\n\nYou are the Gardener.',
}
const standard = parseStandard('civitas.soil', '---\ndescription: How soil is kept.\n---\n\n## Water\n\nDaily.\n')

test('a new persona appears in the catalog and gets a page', () => {
	const pages = renderPages([persona], [standard])
	assert.match(
		pages.get('personas/index.md'),
		/\[Gardener\]\(\/civitas\/personas\/gardener\/\) \| Tends the garden \\\| and/,
	)
	assert.match(pages.get('personas/gardener.md'), /You are the Gardener\./)
	assert.match(pages.get('standards/soil.md'), /\*\*Loaded by:\*\* \[Gardener\]/)
})

test('a persona that loads a standard the plugin does not ship fails', () => {
	assert.throws(() => renderPages([persona], []), /gardener loads civitas\.soil/)
})

test('the modes come from the skill table', () => {
	assert.deepEqual(skillModes('| browse | list it | [browse.md](references/browse.md) |\n| x | y |\n'), ['browse'])
})
