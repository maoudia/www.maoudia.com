---
status: accepted
date: 2026-12-27
decision-makers: Moncef AOUDIA
---

# Each layer has its own kind of test

## Context and Problem Statement

Agents write most of the code and of its tests, so a green test proves little by itself. The rules are pure functions, and the pages only make sense in a browser. How is each part proven?

## Considered Options

- Rules in plain Node with coverage and mutations, pages in real browsers
- Browser tests and a few tests of the rules, without a measure, as before

## Decision Outcome

Chosen option: "Rules in plain Node with coverage and mutations, pages in real browsers", because a mutation shows whether a test would notice a mistake, which coverage alone does not say.

The browser tests are named after what a person or an agent can do. Every page of the sitemap is opened in both languages, so a new page is tested the day it is written.

### Consequences

- Good, because the floors are numbers in the configuration, and they only go up.
- Good, because the browser tests also prove that the site works without WebGL and that pages can be read without JavaScript.
- Bad, because mutations and browsers take minutes, so Firefox and WebKit only run at night.
- Bad, because nothing automatic judges the drawing of a 3D scene.

## More Information

- `vitest.config.ts`, `stryker.config.mjs`, `playwright.config.ts`. The list of checks is in [quality.md](../quality.md).
