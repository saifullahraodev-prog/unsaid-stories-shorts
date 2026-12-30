#!/usr/bin/env bash
# stills.sh <entry.tsx> <scale> <CompId:frame>...   type check + bundle + stills (3 at a time) + one sheet: .cache/quiet/pick.png
set -euo pipefail; cd "$(dirname "$0")/../.."; Q=.cache/quiet; ENTRY=$1; export SC=$2; shift 2
rm -rf "$Q/p"; mkdir -p "$Q/p" "$Q/parts"
npx tsc --noEmit -p . | grep -E "$(basename "$ENTRY")|engine/quiet" || true
node tools/run.mjs bundle "$ENTRY" --out-dir=$Q/bundle --log=error
i=0; for a in "$@"; do printf '%03d %s %s\n' $i "${a%%:*}" "${a##*:}"; i=$((i+1)); done |
  xargs -P 3 -L 1 bash -c 'node tools/run.mjs still .cache/quiet/bundle "$1" ".cache/quiet/p/$0.jpeg" --image-format=jpeg --frame="$2" --scale="$SC" --log=error'
C=$(( $# < 5 ? $# : 5 )); ffmpeg -v error -y -i "$Q/p/%03d.jpeg" -vf "tile=${C}x$(( ($# + C - 1) / C )):padding=6" -frames:v 1 "$Q/pick.png"; echo "$Q/pick.png"
