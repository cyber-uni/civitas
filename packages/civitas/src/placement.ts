import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { detectHarness, type HarnessId, harnessIds, skillsDirectories } from 'cyber-agentkit'

export type Scope = 'repo' | 'user'
export type Form = 'skill' | 'agent'

/** Where the generator reads and writes: the repository, the home folder, and the environment harness detection reads. */
export interface Place {
	readonly repoRoot: string
	readonly home: string
	readonly env: Readonly<Record<string, string | undefined>>
}

/** The open Agent Skills folder, used when no single harness is detected. */
const OPEN_SKILLS_DIR = '.agents/skills'

/** The nearest folder at or above `cwd` that holds `.git`, or `cwd` when there is none. */
export function findRepoRoot(cwd: string) {
	let dir = resolve(cwd)
	for (;;) {
		if (existsSync(join(dir, '.git'))) return dir
		const parent = dirname(dir)
		if (parent === dir) return resolve(cwd)
		dir = parent
	}
}

export function runningHarness(env: Place['env']): HarnessId | 'unknown' {
	return detectHarness({ env }).harness
}

/**
 * The skills folder an automaton is written to: the first folder the running harness reads skills
 * from at that scope, as cyber-agentkit records it, or `.agents/skills` when no harness is detected.
 */
export function skillsFolder(place: Place, scope: Scope): { folder: string; harness: HarnessId | 'unknown' } {
	const harness = runningHarness(place.env)
	const directories = harness === 'unknown' ? undefined : skillsDirectories(harness)
	const relative = (scope === 'repo' ? directories?.project[0] : directories?.user[0]) ?? OPEN_SKILLS_DIR
	return { folder: join(scope === 'repo' ? place.repoRoot : place.home, relative), harness }
}

/** Every skills folder any known harness reads at a scope, so `roster` finds automatons whichever harness wrote them. */
export function allSkillsFolders(place: Place, scope: Scope): string[] {
	const relatives = new Set<string>([OPEN_SKILLS_DIR])
	for (const harness of harnessIds) {
		const directories = skillsDirectories(harness)
		for (const dir of (scope === 'repo' ? directories?.project : directories?.user) ?? []) relatives.add(dir)
	}
	const base = scope === 'repo' ? place.repoRoot : place.home
	return [...relatives].sort().map((dir) => join(base, dir))
}

/** The open Agent Skills folder at a scope, where a write falls back to when the harness's own folder is blocked. */
export function openSkillsFolder(place: Place, scope: Scope) {
	return join(scope === 'repo' ? place.repoRoot : place.home, OPEN_SKILLS_DIR)
}
