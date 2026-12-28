---
status: accepted
date: 2021-11-13
decision-makers: Moncef AOUDIA
---

# Comments with Giscus

## Context and Problem Statement

Readers can comment an article. The site is made of files and has no database, so the comments live elsewhere. Where?

## Considered Options

- Giscus, on GitHub Discussions
- Utterances, on GitHub issues, as before

## Decision Outcome

Chosen option: "Giscus, on GitHub Discussions". The reason for leaving Utterances is not recorded.

The discussions have their own repository since 22 June 2022, and the rebuild of December 2026 kept them.

### Consequences

- Good, because there is no account, no database and no moderation tool to build.
- Good, because an article keeps its comments as long as it keeps its title: that is how Giscus finds the discussion.
- Bad, because a reader needs a GitHub account.
- Bad, because the frame comes from another site: the accessibility tests leave it out, and it cannot follow the materials completely.

## More Information

- `app/components/GiscusComments.vue`, which gives the frame the colors of the page. It loads only when a reader comes near it.
