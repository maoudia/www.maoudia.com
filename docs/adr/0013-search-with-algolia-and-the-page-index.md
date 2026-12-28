---
status: accepted
date: 2026-12-26
decision-makers: Moncef AOUDIA
---

# Search with Algolia and the page index

## Context and Problem Statement

The former site had an Algolia index with its records and its public key. The new site also writes `/index.json`, a list of its pages for agents. What does the search of the site ask?

## Considered Options

- The existing Algolia index, completed by the page index
- The page index alone

## Decision Outcome

Chosen option: "The existing Algolia index, completed by the page index", because Algolia ranks and forgives a typing mistake, and the page index finds the pages Algolia does not know yet and hides those that are gone. It does the work alone when Algolia does not answer.

### Consequences

- Good, because a failure of Algolia does not take the search away.
- Bad, because the words of a search go to another company.
- Bad, because the index is updated after a deployment, with secrets of its own.

## More Information

- `app/utils/algolia.ts`, `app/components/SiteSearch.vue`, `server/routes/algolia.json.ts`, the last step of `.github/workflows/deploy.yml`.
- The key in `shared/kernel/site.ts` is public and can only search.
