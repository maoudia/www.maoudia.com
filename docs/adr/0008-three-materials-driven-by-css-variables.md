---
status: accepted
date: 2026-12-25
decision-makers: Moncef AOUDIA
---

# Three materials driven by CSS variables

## Context and Problem Statement

A visitor chooses the material of the site (glass, soft or matte), the hour, the hue, the depth, the motion and the size of the text. Panels, code, diagrams, comments and 3D scenes all have to follow. How does one choice reach everything?

## Considered Options

- One function that turns the choice into CSS variables
- One light theme and one dark theme from Nuxt UI, as in the first version

## Decision Outcome

Chosen option: "One function that turns the choice into CSS variables", because the look is continuous (an hour, an angle, a depth) and two fixed themes cannot follow it. Why a visitor gets these choices at all, and why these three materials, is not recorded.

### Consequences

- Good, because a component names a role (`.pane`, `.well`, `.key`) and never a color of its own.
- Good, because a scene reads the same variables, and dresses again when they change.
- Good, because the choice is applied before the first paint, and stays in the browser of the visitor.
- Bad, because each change has to be looked at in three materials, by day and by night.

## More Information

- `app/utils/look.ts` writes the variables, `app/assets/main.css` uses them, `useLook()` holds the choice.
- What each color and typeface means: `.claude/skills/site-design/SKILL.md`.
