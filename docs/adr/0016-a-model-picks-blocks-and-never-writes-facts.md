---
status: accepted
date: 2027-01-01
decision-makers: Moncef AOUDIA
---

# A model picks the blocks of a page, and never writes its facts

## Context and Problem Statement

The site composes a page for the need of each visitor. A language model can invent a role or a skill, and a small one on a laptop writes poor HTML. What may the model write?

## Considered Options

- Names of blocks that the site draws with its own words
- HTML written by the model, in an isolated frame
- Both, with the frame for visitors who bring a model

## Decision Outcome

Chosen option: "Names of blocks that the site draws with its own words", because every sentence keeps its public source, the page stays accessible, and a model with 2 billion parameters is enough.

### Consequences

- Good, because what a model invents is an unknown block, and is left out.
- Good, because rules can pick the same blocks, so the page works without a model.
- Bad, because nobody sees a block that the site does not have.

## More Information

- `app/assistant/composer.ts`, `scripts/composer.test.mjs`. It follows [ADR 0005](0005-the-assistant-answers-from-public-facts.md).
- A small model copies the example it is given. It gets the draft of the rules for the same need instead.
