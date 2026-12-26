// @ts-check
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import { previewBase } from './scripts/preview-base.mjs'

// The site is a project Pages site, served under /civitas/. Links in content hard-code that prefix,
// and scripts/check-links.mjs fails the build on one that leads nowhere.
const base = '/civitas'

// Once this site is served, it takes over every path under /civitas/ from cyber-uni.github.io, which
// held the design pages there. These keep the old addresses working.
const DESIGN_PAGES = [
	'layers',
	'vocabulary',
	'independent-use',
	'motive-model/overview',
	'motive-model/positions-are-not-roles',
	'motive-model/four-actors',
	'motive-model/faces-and-the-gate',
	'motive-model/delegates-and-surfaces',
	'motive-model/variants',
	'motive-model/scenarios',
	'motive-model/recursion',
	'motive-model/glossary',
]

const MODES = ['browse', 'recommend', 'commission', 'customize', 'refit', 'roster', 'decommission']

export default defineConfig({
	site: 'https://cyber-uni.github.io',
	// A PR preview builds under its own base, passed in SITE_BASE; previewBase() moves the hard-coded links there.
	base: process.env.SITE_BASE ?? base,
	redirects: Object.fromEntries(DESIGN_PAGES.map((page) => [`/${page}`, `${base}/design/${page}/`])),
	integrations: [
		starlight({
			title: 'civitas',
			description:
				'The Guild: a catalog of personas for agent-driven software development, commissioned into your repository as skills.',
			favicon: '/img/logo.svg',
			logo: { light: './src/assets/civitas-light.svg', dark: './src/assets/civitas-dark.svg', alt: '' },
			customCss: ['./src/styles/global.css'],
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/cyber-uni/civitas' }],
			sidebar: [
				{
					label: 'The plugin',
					items: [
						{ label: 'What it is and is not', slug: 'guild' },
						{ label: 'Install', slug: 'guild/install' },
						{ label: 'The guild skill', slug: 'guild/modes' },
						{ label: 'Modes', items: MODES.map((mode) => ({ slug: `guild/modes/${mode}` })) },
						{ label: 'Customize standards', slug: 'guild/customize' },
					],
				},
				{ label: 'Personas', items: [{ autogenerate: { directory: 'personas' } }] },
				{ label: 'Standards', collapsed: true, items: [{ autogenerate: { directory: 'standards' } }] },
				{
					label: 'civitas, the design',
					items: [
						{ label: 'What is civitas', slug: 'design' },
						{ label: 'Layers', slug: 'design/layers' },
						{ label: 'Using parts on their own', slug: 'design/independent-use' },
						{ label: 'Fleet vocabulary', slug: 'design/vocabulary' },
						{
							label: 'The Motive Model',
							collapsed: true,
							items: [
								{ label: 'Overview', slug: 'design/motive-model/overview' },
								{ label: 'Positions Are Not Roles', slug: 'design/motive-model/positions-are-not-roles' },
								{ label: 'The Four Actors', slug: 'design/motive-model/four-actors' },
								{ label: 'Two Faces and the Gate', slug: 'design/motive-model/faces-and-the-gate' },
								{ label: 'Delegates and Surfaces', slug: 'design/motive-model/delegates-and-surfaces' },
								{ label: 'Variants and How People Grow', slug: 'design/motive-model/variants' },
								{ label: 'Scenarios', slug: 'design/motive-model/scenarios' },
								{ label: 'Recursion', slug: 'design/motive-model/recursion' },
								{ label: 'Glossary', slug: 'design/motive-model/glossary' },
							],
						},
					],
				},
			],
		}),
		previewBase(),
	],
})
