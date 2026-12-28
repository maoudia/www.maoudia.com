---
status: accepted
date: 2026-12-26
decision-makers: Moncef AOUDIA
---

# A static site and one Cloudflare Worker

## Context and Problem Statement

The site was made with Hugo and published to GitHub Pages. It now has to answer agents too, with an MCP server and a Markdown version at the address of each page, which files alone cannot do. What builds it, and what serves it?

## Considered Options

- Nuxt generated as files, behind one Cloudflare Worker
- Nuxt generated as files, on Cloudflare Pages with functions, used from 25 to 26 December 2026
- Hugo on GitHub Pages, as before

## Decision Outcome

Chosen option: "Nuxt generated as files, behind one Cloudflare Worker", because one configuration then holds the pages, the code, the logs, the previews and the address, and because previews and rollback use the versions of the Worker. It fits in the free plan.

The reason for Nuxt rather than another framework is not recorded.

### Consequences

- Good, because there is no database, no account and no server to look after.
- Good, because files that are the same for everyone skip the Worker, and do not count in its 100,000 requests a day.
- Bad, because a request has 10 ms of CPU: heavy work belongs to the build or to the browser.
- Bad, because the site depends on one host for its previews, its deployment and its rollback.

## More Information

- `nuxt.config.ts`, `wrangler.jsonc`, `worker/`. How it is published: [ADR-0011](0011-publish-only-from-github-actions.md).
- Look at it again when the free plan is no longer enough.
