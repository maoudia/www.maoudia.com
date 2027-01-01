---
status: accepted
date: 2027-01-01
decision-makers: Moncef AOUDIA
---

# Publish the pages that were checked

## Context and Problem Statement

`Deploy` built the site again after `Checks`, and tested it only once it was live. What went live was not exactly what had been checked, and a fault was visible until the rollback. How do we make sure that visitors only get pages that passed?

## Considered Options

- Keep the built pages of `Checks`, sign them, and test them at a hidden address before they go live
- Build again in `Deploy`, and roll back when the live site fails
- Send a small share of the visitors to the new version first

## Decision Outcome

Chosen option: "Keep the built pages of `Checks`, sign them, and test them at a hidden address before they go live", because a fault then stops before the visitors, and GitHub and Cloudflare give both for free. A share of the visitors says little on a small site.

### Consequences

- Good, because pages without a signature of `main` and of the same commit are refused
- Good, because a failed test leaves the live site as it is
- Bad, because the pages are kept for 30 days: an older commit needs a new run of `Checks`
- Bad, because the browser tests still build the site on their own machine, from the same commit

## More Information

`.github/workflows/checks.yml` (jobs `site` and `attest`), `.github/workflows/deploy.yml`. `.github/workflows/uptime.yml` tests the live site twice an hour. It completes [ADR-0011](0011-publish-only-from-github-actions.md).
