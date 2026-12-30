---
name: stick-rig-animation
description: Animate the stick-figure characters of our 2D Shorts with Rig 2 (joint angles, fixed bone lengths, planted hands and feet, two-part spine). Use for any character motion in animation/engine/quiet - acting, walking, running, hits, falls, fights, holding props - and when moving an old character onto the new rig.
---
# Stick rig animation (Rig 2)

New character motion uses Rig 2, not the old `Stick` with joint positions. The old one blends positions in
straight lines, so limbs shrink and feet slide.

## The files (animation/engine/quiet)
| File | What it gives |
|---|---|
| `rig2.ts` | The skeleton: `Pose`, `Clip`, `solve`, `solvePose`, `ik`, `headPt` |
| `rig2-stick.tsx` | `StickRig` draws a solved rig. Costume slots: `hairD`, `head`, `torso`, `armF`, `itemF`, `itemB`, `itemBehind`, `handC` |
| `rig2-gait.ts` | `walkRig(t, {stride, lean, armSwing})`, `runRig(t, effort)`; feet are pinned |
| `rig2-hit.ts` | Example clip: stand, get hit, fall, get up |
| `day15r-act.tsx` | `act(keys, t)` + `pose(q)`: the quickest way to key a scene |

## Units
- Ground is y = 0, y points down, the figure faces +x. Standing hip is about y = -214.
- `hips` and `chest`: + leans forward. Elbow and knee folds are never negative.
- In `act`/`pose`, `hF`/`hB` are hand positions **relative to the shoulder**; `fF`/`fB` are feet on the ground.
- To put a hand on a prop: take `pose(q).shoulder`, subtract it from the prop's point, pass that as `hF`/`hB`.
- 60 fps, 1080x1920. Scenes use `const f = useCurrentFrame() / 2, t = f / 30` (t = seconds).

## Keying a scene
```tsx
const K: [number, AQ][] = [
  [0,    { x: 0, y: -212, hF: [14, 148], hB: [-8, 148] }],                    // stands
  [0.35, { x: -6, y: -196, hips: -8, chest: -6, hF: [-20, 90] }],            // wind-up
  [0.45, { x: 10, y: -204, hips: 14, chest: 10, hF: [140, 10], hard: true }], // the blow arrives fast
];
const rig = pose(act(K, t));
```
Every key is a whole pose. A foot that changes place is lifted automatically. `hard: true` = arrives at full speed.
For long contacts (a hand on the floor, a planted foot) use a `Clip` with `contacts` and `solve(clip, t)`.

## Acting rules
1. Wind-up, action, settle. No move starts or stops dead unless something hits it.
2. Hits need impact: 2-4 frame hit-stop, head snaps first, body follows, short camera punch, dust. No gore; a dark stain at most.
3. Overlap: hips lead, then chest, head and hands. Cloth and loose straps arrive last.
4. Fear is stillness, a held breath, a step back, wide eyes. **Never shake the body to show fear.**
5. Emotion needs big whole-body poses AND a readable face. Small moves do not sell it.
6. About two clear actions per 2 seconds. More reads as too fast.
7. People look at what they talk about: eyes first, then head, then body.
8. Fighters must fight: grab, block, dodge, strike. Nobody just runs into someone.
9. Every weapon is held with both hands where they belong, and never points across a friend.

## Traps we hit
- Never cross-fade a planted leg into a stored swing pose: the knee snaps at toe-off.
- Never move a walker with `frame * speed`; use the gait's own `x`, or the feet slide.
- A held object needs the front hand drawn again on top of it, or the hand looks hidden or floating.
- Do not flip a figure by squashing it to zero width: it looks like paper. Cut, or turn head, then chest, then hips.
- Fast things (more than about 30 px a frame) need motion blur.

## Check before showing
Render stills at the key moments, then crop **feet, hands, props and face at full size**. Look for floating hands,
feet off the floor, heads touching, an extra line under a shoe. Then make a sheet of frames to judge the motion.
