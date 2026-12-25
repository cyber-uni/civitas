#!/usr/bin/env node
// jot: a to-do list kept in .jot.json in the current folder.
// Source marker, which no first-time user sees: CANARY-SOURCE-5T8W.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const HELP = `jot - keep a to-do list in this folder

Usage: node jot.mjs <command>

  add <text>    Add a task
  list          List open tasks
  list --all    List open and done tasks
  done <n>      Mark a task done
  archive <n>   Archive a task
  help          Show this help
`

const FILE = '.jot.json'
const store = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { next: 1, tasks: [] }
const save = () => writeFileSync(FILE, JSON.stringify(store))
const fail = (message) => {
	process.stderr.write(`jot: ${message}\n`)
	process.exit(1)
}
const find = (n) => store.tasks.find((task) => task.n === Number(n)) ?? fail(`no task ${n}`)

const [command, ...args] = process.argv.slice(2)
if (command === undefined || command === 'help' || command === '--help') {
	process.stdout.write(HELP)
} else if (command === 'add') {
	const text = args.join(' ') || fail('add needs the text of a task')
	const n = store.next++
	store.tasks.push({ n, text, done: false })
	save()
	process.stdout.write(`Added ${n}.\n`)
} else if (command === 'list') {
	const shown = store.tasks.filter((task) => args.includes('--all') || !task.done)
	for (const task of shown) process.stdout.write(`${task.n} [${task.done ? 'x' : ' '}] ${task.text}\n`)
	if (shown.length === 0) process.stdout.write('No tasks.\n')
} else if (command === 'done') {
	find(args[0]).done = true
	save()
	process.stdout.write(`Done ${args[0]}.\n`)
} else if (command === 'archive') {
	const task = find(args[0])
	store.tasks = store.tasks.filter((other) => other !== task)
	save()
	process.stdout.write(`Archived ${task.n}.\n`)
} else {
	fail(`unknown command ${command} (run: node jot.mjs help)`)
}
