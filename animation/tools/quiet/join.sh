#!/usr/bin/env bash
# join.sh <out.mp4> <frames wanted> <mix.wav or -> <part names in order>...   refuses a wrong frame count and never overwrites
set -euo pipefail; cd "$(dirname "$0")/../.."; OUT=$1; WANT=$2; MIX=$3; shift 3; L=.cache/quiet/parts/join.txt; : > "$L"; tot=0
[ -e "$OUT" ] && { echo "$OUT exists, not overwriting"; exit 1; }
for c in "$@"; do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 ".cache/quiet/parts/$c.mp4" | tr -d ',\r'); tot=$((tot+n)); echo "$c: $n"; echo "file '$c.mp4'" >> "$L"; done
echo "frames $tot (want $WANT)"; [ "$tot" = "$WANT" ] || { echo "not joined"; exit 1; }
mkdir -p "$(dirname "$OUT")"
if [ "$MIX" = - ]; then ffmpeg -v error -f concat -safe 0 -i "$L" -c copy -movflags +faststart "$OUT"; else ffmpeg -v error -f concat -safe 0 -i "$L" -i "$MIX" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart "$OUT"; fi
echo "$OUT"
