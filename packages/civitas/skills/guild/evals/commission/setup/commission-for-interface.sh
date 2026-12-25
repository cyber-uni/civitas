#!/bin/sh
# Claude Code's sandbox denies writes to .claude/skills, where the generator commissions for Claude Code. Put a `node`
# first on PATH that hides Claude Code's markers, so the generator sees no known harness and writes to .agents/skills.
set -e
real=$(command -v node)
printf '#!/bin/sh\nexec env -u CLAUDECODE -u CLAUDE_CODE_CHILD_SESSION -u CLAUDE_CODE_SESSION_ID "%s" "$@"\n' "$real" > .skill-test/bin/node
chmod +x .skill-test/bin/node
