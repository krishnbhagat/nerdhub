#!/bin/sh
# Kept for the old name: the quick checks are now npm run gate (tools/gate.mjs).
exec node "$(dirname "$0")/gate.mjs" "$@"
