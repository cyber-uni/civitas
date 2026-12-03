/** A run that cannot complete: the CLI prints the message and exits 1. */
export class CivitasError extends Error {
	readonly code: string
	constructor(code: string, message: string) {
		super(message)
		this.code = code
	}
}

/** A bad command line: the CLI prints the message and the usage, and exits 2. */
export class UsageError extends Error {}
