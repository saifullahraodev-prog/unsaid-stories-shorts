#!/usr/bin/env bash
# render.sh <CompId> <from-to> <name> [...]   silent parts, two at a time -> .cache/quiet/parts/<name>.mp4  (run stills.sh first: it bundles)
set -euo pipefail; cd "$(dirname "$0")/../.."; mkdir -p .cache/quiet/parts
printf '%s %s %s\n' "$@" | xargs -P 2 -L 1 bash -c 'node tools/run.mjs render .cache/quiet/bundle "$0" ".cache/quiet/parts/$2.mp4" --frames="$1" --concurrency=2 --crf=13 --muted --log=error && echo "done $2"'
