---
name: site-design
description: The design system of www.maoudia.com and the choices Moncef made or rejected. Use before you add or change a color, a button, a drawing, an animation, a 3D scene, a diagram, a layout or the assistant Symbiose.
---

# Design of www.maoudia.com

- Two colors with a meaning: **blue is the agent, orange is the person**. Two typefaces with the same meaning: Hubot Sans and Mona Sans. Never use them the other way round.
- The three levels are one disc (person), a disc and a rounded square (agent), or half of each: `LevelMark.vue`, `useLevel()`.
- Never an emoji, anywhere: `i-lucide-*` icons, or the real logo of a product. `curl -sf <svg> | node scripts/logo.mjs <name>` adds a logo, `shared/content/logos.ts` links it to a name. The radar, the mind and the Mermaid diagrams then show it by themselves. A block of a diagram without a product takes an icon of `public/images/concepts` (`pictureOf`): no block is a bare name.
- The visitor chooses material, hour, color, depth and motion (`app/utils/look.ts`). Everything new must follow: use `.pane`, `.well`, `.r-pane`, `--agent`, `--person`, and the `--ui-*` colors. A 3D scene reads its colors too: give it a `dress()` that runs again when the look changes, day and night.
- The three materials must be told apart at a glance: glass is a drop of color behind a frosted plate, soft is one surface shaped by light, matte is ink on paper with a flat shadow. A new knob, slider or button gets its version for each in `main.css`.
- A theme of a drawing (`themes` in `shared/content/brand.ts`) is a mood, never plain orange or plain blue: the signs are orange and blue and would vanish. Five light, five dark, and seven from the charts of the journey under generic names (never the name of a company), each with its own background. Refused: saturated palettes, near twins, and a row of dots without the name of the chosen one.
- Icons have no plate of glass over them.
- One shape everywhere, not a visitor choice: controls are capsules (`rounded-full`), panels take `--r`, what sits inside a panel takes `--r-in`. Never a square corner.
- The portrait photo stays flat and whole: it slides as a layer, never in relief, never turned. In Fusion it is half the photo, half the 3D twin, cut in the middle of the nose. No slider, no circle around it: choosing Fusion in the hero starts its show at once, and the steps come back in green.
- The name is written Moncef AOUDIA, never Moncef alone. The title is `role` in `text.ts`: « Tech Lead boosté à l'IA ». Bigger titles were rejected.
- `brings` in `content/journey` holds the strengths, each with its part of the brain (value, people, agile first) and one sentence of proof taken from the role. No proof, no strength.
- The first screen is light and generous. No dark "AI" gradient, no wall of cards, no icon on every line.
- 3D (`createRenderer`, `skyLight`, `sunDirection` in `app/scenes/stage.ts`) loads after the page, stops off screen, respects `still()`, and has an equivalent in HTML when WebGL is missing.
- The portrait (`public/images/moncef.webp`) is the real profile photo, cut out. It is on the first screen, framed like the profile pictures: head and shoulders, the whole head, hair included. It works like a layered app icon (tile, plates of glass, person out of the tile, name in front) with a parallax. `Portrait.vue` adds the twin made of points: beside the person when boosted, one half in fusion. Never redraw the face. Rejected: a modelled 3D bust, a ring around the head, points over the face.
- The assistant is named **Symbiose**, in both languages (`face-shader.ts` draws it, `face.ts` moves it). It is a glossy ball, half orange (the person), half blue (the agent), with a dark visor, eyes of light and two hands. Simple shape, expressive eyes, clear states. Rejected: a drawn head, a clay bust, a human face in 3D. It is on `/brand/` with its expressions, in the guide, on the message page and at the end of the road.
- Motion explains something: order, cause, or what changed. `still()` is true when the motion dial is at zero or the system asks for less motion.
- **Every agent in a drawing is a Symbiose**: `AgentFace.vue` in a page, `agentFace()` in an SVG, `littleSymbiose()` in a 3D scene. Never a robot, never `i-lucide-bot` in an animation.
- **People are never the same twice**: `PersonFace.vue` and `useCrowd()` draw another team at each visit and each time a drawing changes. All skins, ages and cuts, always in orange.
- Symbiose must stay discreet: it can hide at the edge, sleep in the header, and wake up from the footer.

## Pieces to reuse

| Need                                    | Use                                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| Main action, chosen item                | `.key` (follows the material)                                                   |
| Group of choices                        | `.seg`, `.toggle`, `.chosen`, `.chip`                                           |
| Zoom and full screen                    | `ViewTools.vue`, `useFullScreen()`; `ZoomFrame.vue` around a wide drawing       |
| Craft, boosted, fusion                  | `EraSwitch.vue`, `LevelMark.vue`, `useLevel()`                                  |
| Tag, small label                        | `.tag` (follows the material)                                                   |
| Icon of an app or a logo                | `AppIcon.vue`, `.mark` (`--tile-*`: glossy plate, pebble of clay, stamp in ink) |
| Text under the mouse                    | `data-hint`, explained in `hints.ts`                                            |
| Panel that closes on Escape and outside | `useDismiss()`                                                                  |
| Color of a scene                        | `cssColor()`, `cssHex()`, `--agent`, `--person`, `--key`                        |

## Rules learned the hard way

- An icon alone is fine for a tool everybody knows, with an `aria-label` and a `data-hint`: one short sentence that says what it does. It shows under the mouse, with the keyboard, and with a long press. Never `title`.
- Everything follows the material: tags, small buttons, icons and logos too. A flat grey capsule on glass was refused.
- A page that sells is not a wall of text: icons, a small drawing, short lines, and one clear button.
- A picture inside a frame shares its center and its rounding. Check the smallest width first: 320 pixels.
- The look is a material, then a variant of it (`variants` in `look.ts`), both in the same case. A variant or "Surprise me" never changes the material. Only Symbiose does it, when somebody asks « Surprenez-moi », with a way back.
- A selection must make a graph clearer. In the mind the chosen one goes to the middle column, its neighbours sit on two sides, the rest fades (`seat()` in `mind-scene.ts`).
- A block with inner layers takes `isolation: isolate`, otherwise its buttons come through the guide.
- Code never wraps: it scrolls. Its colors come from `--code-*`.
- Calm motion. Two animations were taken back because they were too strong. When Moncef likes one, improve around it and do not replace it.
- Look at 390, 1024 and 1440 pixels, day and night, in the three materials, before you say it is done.
