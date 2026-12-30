---
name: shorts-set-and-lighting
description: Build and light the SVG sets of our 2D Shorts - depth layers, haze, contrast behind the characters, one main light, shadows, rim light and character glow, real-world scale. Use when drawing or redrawing any background, set, prop or shot framing in animation/engine/quiet, or when a scene looks flat, empty or dark.
---
# Sets and lighting

Our look: flat SVG drawings with dark ink outlines, plus depth and light. Keep the outline style and the colours.

## The set rules (all five, every shot)
1. The set fills the **whole 9:16 frame**. No empty sky or empty floor.
2. At least **four depth layers**, including a **dark, slightly blurred foreground**.
3. Distant layers get **lighter and hazier**, ink lines included.
4. The area behind the characters is **clearly lighter or darker than they are**.
5. **One main light source.** Every shadow and every rim follows it.

Test rule 4 with a black-and-white copy: if the character does not stand out in grey, fix the values, not the colours.

## Layer order (copy this)
`Street` in `day15r-kit.tsx` is the model. Back to front, with how much each layer follows the camera:

| Layer | Follow |
|---|---|
| Sky, sun, smoke | 0.06 |
| Far city + haze | 0.16 |
| Middle buildings + haze | 0.42 |
| Far pavement + light haze | 0.8 |
| Road + **cast** | 1 |
| Near rubble in shadow | 1.3 |
| Black foreground, blur about 6 px | separate |

Other models: `day13-wide2.tsx` (battlefield), `day15r-hook4.tsx` (dark room, moon in the window as the only light).

## Lighting every figure
- `Lit10` (`day10-keys.tsx`): shade on the far side, a warm or cool rim on the light side, soft bloom.
  `dir` points to the light. Pass `u = 1 / zoom` so the rim keeps the same width on screen.
- Each figure has a cast shadow on the floor or wall, away from the light.
- The hero glows the most, others less. A red accent (flag, bandana) glows its own colour.
- `lighting.tsx` has `MotivatedLight`, `WallCastShadow`, `HeroRimLight`, `WhipBlur`.
- Use one accent colour that carries the story and keep it rare.

## Scale
Props keep their real size next to people: a car is bigger than a person, a door is taller, a child reaches an adult's
waist or chest. In `day15r-kit.tsx`, 280 px = 1 m at scale 1. Cover must really hide the man behind it.

## Camera
- Good: slow push-in, side tracking with a fast blurred near layer, whip pan, a short punch on impact, match cuts.
- Rejected: tipping the flat drawing in fake 3D, orbiting flat cards, shaky dutch angles. A new angle needs a new drawing.
- When a camera moves, make sure no layer edge comes into the frame at the first or last frame.

## Traps
- SVG blur and colour filters: set `colorInterpolationFilters="sRGB"` or colours shift.
- Give every gradient, filter and mask id a prefix per scene; repeated ids break when scenes share a page.
- Glow in glasses or near eyes can look like sore eyes. Check faces close up.
