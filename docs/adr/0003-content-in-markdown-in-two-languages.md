---
status: accepted
date: 2026-12-24
decision-makers: Moncef AOUDIA
---

# Content in Markdown, in two languages

## Context and Problem Statement

The articles were in AsciiDoc, in English and French. The new site is read by people and by agents, from the same facts. What form do the pages, the articles and the roles take in the repository?

## Considered Options

- Markdown files read by Nuxt Content, one per language
- AsciiDoc files, as in the Hugo site

## Decision Outcome

Chosen option: "Markdown files read by Nuxt Content, one per language", because the same source gives the page of a person and the Markdown an agent reads. Any other reason for leaving AsciiDoc is not recorded.

English lives at the root and French under `/fr`. The words of the interface are typed objects in `shared/content`, where a missing language is a type error.

### Consequences

- Good, because a page, a feed, the search records and the answers to agents all come from one file.
- Good, because the old addresses stayed the same or are redirected.
- Bad, because each text is written twice, and naturally in both languages rather than translated word for word.
- Bad, because a `::component` in Markdown also needs a plain version for agents. `npm test` fails when its syntax leaks.

## More Information

- `content/{en,fr}`, `content/journey`, `content.config.ts`, `server/utils/markdown.ts`.
- The voice of the site: `.claude/skills/site-writing/SKILL.md`.
