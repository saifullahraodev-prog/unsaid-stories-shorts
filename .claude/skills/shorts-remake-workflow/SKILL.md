---
name: shorts-remake-workflow
description: Make or remake a short vertical story video in our style, from script to final file - hook, logical story, shot-by-shot approval, rendering in parts, sound, joining and checks. Use when someone wants to recreate their own video in this style, start a new Short, fix a weak hook or ending, or assemble the final video.
---
# Make or remake a Short in our style

Load `stick-rig-animation` for characters and `shorts-set-and-lighting` for sets.

## Before you start
Ask which video to recreate and get the file. Then:
1. Pull frames (`ffmpeg -i in.mp4 -vf "fps=2,scale=270:-2,tile=8x5" -frames:v 1 sheet.png`) and list every shot: time, who, what, words.
2. Check the logic of each shot: where is everyone, why do they do it, what does each person know? Fix what makes no sense.
3. Write a short shot list, ask 1-3 clear questions, and wait for a yes. This saves redo rounds.
4. **Keep that person's own story and lines.** Copy our look and movement, not our characters or plot.

## Hook and ending
- The hook is one real-feeling scene of several quick cuts (our Day 15 hook: 7 shots in 7.65 s), not one long shot.
- Something happens in the first second: a fall, a sound, a question.
- Raise a question and do **not** answer it on screen. Then a hard cut to the story.
- Give the viewer one object or mark to remember (our helmet with the red bandana, the scar) and light it.
- The ending answers with the same place, object and light. Last line short. The last frame leads back into the first.
- When copying a reference hook, count its cuts frame by frame first. Do not guess.

## Order of work, stopping for approval at each step
1. One test scene in the new style. 2. The hook. 3. The other scenes, one clip each. 4. A joined preview.
5. Voices and sound, each take approved. 6. The final file.

Never render the full video in one go before the scenes are approved. Never overwrite an earlier version: use v2, v3.

## Commands (run in Git Bash, inside the `animation` folder)
```bash
cd animation && npm install                                    # once
bash tools/quiet/stills.sh src/day15-remake-entry.tsx 0.5 SHK4:60 SHK4:300   # stills -> .cache/quiet/pick.png
bash tools/quiet/render.sh SHK4 0-229 a SHK4 230-458 b         # parts, two at a time -> .cache/quiet/parts/
bash tools/quiet/join.sh out/preview_v1.mp4 459 mix.wav a b    # joins only if the frame count is right
```
`stills.sh` also makes the bundle that `render.sh` uses, so run it again after every code change. Without sound, give `-` instead of `mix.wav`.
For a new video, make `animation/src/<name>-entry.tsx` like `animation/src/day15-remake-entry.tsx`: one composition per shot, 60 fps, 1080x1920.
Finished examples: `animation/src/day13-remake-entry.tsx` (trench battle), `animation/src/day15-remake-entry.tsx` (street fight and family scenes).

## Sound
- Music is the story: low under the talk, up in the action, the drop exactly on the biggest hit, silence before the last line.
- Every volume change is eased. Big hits dip the music for a moment. Sound on every scene, but not on every movement.
- Measure the beat from the song file; do not guess the tempo.
- Speech is a real performed voice with the right age and feeling. No voice under a text bubble.
- Target about -14 LUFS, true peak below -1 dBFS.
- **Not included for Days 13-15:** the songs, sound effects and voices. The mixers in `animation/audio/quiet_day*.py` read from the
  owner's own `D:/shorts` folders, so they will not run elsewhere. Use them as examples and point them to your own
  sounds. Use music you are allowed to use.

## Checks before sending
- Frame count and length right; no black or frozen part (`blackdetect`, `freezedetect`).
- Contact sheet of the whole film, and a close sheet around every cut.
- Close-up crops of hands, feet, props, faces. Captions readable and inside the safe area.
- Loudness and peak (`ebur128=peak=true`). Say plainly what was not checked.
