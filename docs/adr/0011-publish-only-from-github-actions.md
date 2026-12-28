---
status: accepted
date: 2026-12-25
decision-makers: Moncef AOUDIA
---

# Publish only from GitHub Actions, behind a switch

## Context and Problem Statement

The new site replaces one that is live, at the same address. Agents push branches, and a merge must not put the new site online before its owner decides it. Who publishes, and what happens when a version is bad?

## Considered Options

- GitHub Actions, behind a repository variable, with a smoke test and a rollback
- GitHub Actions to GitHub Pages, as before
- `wrangler deploy` from the machine of a person or an agent

## Decision Outcome

Chosen option: "GitHub Actions, behind a repository variable, with a smoke test and a rollback", because the secrets then stay in GitHub, a version online is always a commit of `main` with green checks, and only the owner sets the variable.

GitHub Pages cannot run the Worker of [ADR-0001](0001-a-static-site-and-one-cloudflare-worker.md).

### Consequences

- Good, because a merge publishes nothing until `CLOUDFLARE_DEPLOY` is `true`.
- Good, because a version that fails its smoke test on the live site gives its place back to the previous one, and the run stays red.
- Good, because each pull request of the repository has a preview, away from the address of the site.
- Bad, because nothing can be published while GitHub Actions is down.
- Bad, because a bad version is online for as long as the smoke test takes.

## More Information

- `.github/workflows/deploy.yml` and `preview.yml`, `scripts/smoke.mjs`, `.claude/skills/site-launch/SKILL.md`.
