#!/bin/sh
# Eval: see README.md. Usage: run.sh <output folder> [model]. Spends real model calls.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
exec sh "$here/../run-case.sh" "$here" "$@"
