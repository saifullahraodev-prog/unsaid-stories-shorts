# Unsaid Stories: Shorts

Scripts, production packs, upload sheets, stills, audio and renders for the Unsaid Stories YouTube Shorts.

The Remotion render code (casts, sets, motion tests, films) is in a separate repo:
https://github.com/saifullahraodev-prog/studio, under `engine/quiet/` (registered in `src/Root.tsx`).
Render a still: `npx remotion still src/index.ts <CompositionId> out.png --frame=N`

## Recreate your own video in this style

The newest animation code (Day 13 and Day 15 remakes, the new character rig) is in this repo, under `animation/`.

1. Install Node.js (LTS), Git (with Git Bash) and FFmpeg. Clone or pull this repo, then run `npm install` inside `animation/`.
2. Open the repo folder in Claude Code and give it your video file.
3. Say: *"Use the shorts-remake-workflow skill. Recreate my video in this style. Keep my story. First show me the shot list."*

The rules are in `CLAUDE.md`, the three skills in `.claude/skills`. Finished examples: `animation/src/day13-remake-entry.tsx`
and `animation/src/day15-remake-entry.tsx`. The songs, sound effects and voices the mixers read are not included: use your own.
