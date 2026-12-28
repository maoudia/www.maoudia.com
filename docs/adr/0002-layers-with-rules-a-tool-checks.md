---
status: accepted
date: 2026-12-28
decision-makers: Moncef AOUDIA
---

# Layers with rules a tool checks

## Context and Problem Statement

The same rules and texts serve a page, a file written at build time, the Worker and the tests. They all lived in one folder, `shared/utils`, where nothing stopped a rule from depending on a text or on the browser. How does the shared code stay usable everywhere?

## Considered Options

- Four layers in `shared/`, with their rules in dependency-cruiser
- One flat folder, `shared/utils`, as before

## Decision Outcome

Chosen option: "Four layers in `shared/`, with their rules in dependency-cruiser", because the same use cases then run in a page, in the build and in the Worker, and a tool keeps it true at each change. Why four layers, and not three or five, is not recorded.

`kernel`, `domain`, `content`, `application`: each one may import only those before it. The Worker and the server are adapters around them. The engines of `app/` never reach for a component or a page.

### Consequences

- Good, because a rule can be tested in plain Node, without a page or a framework.
- Good, because three.js has one door, so that no page loads it by accident.
- Bad, because Nuxt imports some names by itself, out of sight of the tool. In the shared layers, `tsc -p shared` refuses those.

## More Information

- `.dependency-cruiser.cjs`, run with `npm run arch`. The picture is in [architecture.md](../architecture.md).
