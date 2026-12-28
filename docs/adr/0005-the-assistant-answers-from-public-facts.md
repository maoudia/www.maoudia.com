---
status: accepted
date: 2026-12-26
decision-makers: Moncef AOUDIA
---

# The assistant answers from public facts, without a model on a server

## Context and Problem Statement

Symbiose, the guide of the site, answers any question about Moncef AOUDIA. A wrong or private answer is worse there than in a page, and a model on a server costs money. What does it answer from, and who runs the model?

## Considered Options

- Public facts, put into words by the model of the browser or of the visitor
- A search in the pages, without answers in words, as in its first version
- A model on a server

## Decision Outcome

Chosen option: "Public facts, put into words by the model of the browser or of the visitor", because it always answers, even without a model, and costs nothing. A model on a server can cost money or invent an answer in the name of Moncef, so it needs their agreement first.

### Consequences

- Good, because the talk goes from the browser to the model the visitor chose. This site sees nothing.
- Good, because without a model, or when it fails, the facts are shown as they are.
- Bad, because the quality of the words depends on a model the site does not choose.
- Bad, because `shared/content/knowledge.ts` is one more place to keep true and free of client details.

## More Information

- `app/assistant/`, `app/components/GuidePanel.vue`, `scripts/guide.test.mjs`, `scripts/model.test.mjs`.
- The model of the browser downloads only after a click. The key of a remote provider stays in the memory of the tab. Plain HTTP is accepted only for a model on the same machine.
