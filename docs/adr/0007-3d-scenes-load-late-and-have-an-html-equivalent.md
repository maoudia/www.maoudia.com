---
status: accepted
date: 2026-12-25
decision-makers: Moncef AOUDIA
---

# 3D scenes load late and have an HTML equivalent

## Context and Problem Statement

The journey, the portrait, the mind, the desk, the library and the games are drawn with three.js. It is heavy, and some machines have no WebGL or would draw it in software. How do the scenes stay an addition and never a condition?

## Considered Options

- Load each scene after the page, with HTML that does the same thing
- Import three.js with the page

## Decision Outcome

Chosen option: "Load each scene after the page, with HTML that does the same thing", because the first load of the home page has a budget of 360 kB, and because a visitor without WebGL must lose nothing but the drawing.

A scene is a function: `create…(canvas, …)` returns `dress`, `destroy` and its actions, or nothing without WebGL. The component then keeps its HTML.

### Consequences

- Good, because a page can be read and used before, or without, its scene.
- Good, because a scene stops off screen and shows its last image when a person asks for less motion.
- Bad, because each scene exists twice, and both have to change together.
- Bad, because the browser tests draw in software or not at all: a person has to look at the scenes.

## More Information

- `app/scenes/`, with `stage.ts` for the renderer and the light. The rule `three-stays-in-the-scenes` guards the door.
- The recipe: `.claude/skills/site-scenes/SKILL.md`.
