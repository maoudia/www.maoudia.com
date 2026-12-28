---
name: site-scenes
description: How the 3D scenes, games, animations and films of www.maoudia.com are made, and what was rejected. Use before you add or change something that moves, a three.js scene, a game or a video.
---

# Scenes, games and films

## A scene

- Code in `app/utils`, without Vue: `create…(canvas, …)` returns `dress`, `destroy` and its actions, or nothing without WebGL. The component then shows HTML that does the same thing.
- `stage.ts` gives the renderer, the light and the sun. The colors come from the page, and `dress()` runs again when the look changes.
- It loads after the page, stops off screen, and draws nothing when nothing moves. On a phone it draws fewer pixels.
- Every scene has the same tools: `ViewTools.vue` (zoom, full screen), `useFullScreen()`, and `PlayKeys.vue`, which lists its keys. Escape always leaves.

## Motion

- It explains an order, a cause or a change. Otherwise it goes.
- Calm. Two animations were taken back because they were violent. When Moncef likes one, improve around it.
- `still()` is true when the visitor or the system asks for less motion: show the last image, not an empty one.
- Fusion starts at once from the portrait: one button with an icon, no slider, no text. The person and Symbiose become one circle, half and half.

## A game

- It is about choices a client knows (a price, a payment, an order), not names of tools. No quiz.
- Its rules work without WebGL, with the keyboard, and on a phone.
- The road ends with the portrait in its ring: it fills up, and a click opens the contact page.

## A film

`node scripts/film.mjs [fusion|road] [en|fr]` films the real site, one image at a time, with a clock of its own. It needs a build, `npm run preview` and ffmpeg. Film again when the first screen, Fusion or the road changes, and look at the four videos before you commit them. Never build while it films.
