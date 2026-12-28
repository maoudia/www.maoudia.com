---
name: site-launch
description: How www.maoudia.com is previewed, merged, published, released and rolled back. Use before you push, merge, tag, publish or touch a workflow or Cloudflare.
---

# Publish www.maoudia.com

- A branch, Conventional Commits, a pull request. `Preview` writes its address in a comment. One pull request at a time for the same work, squashed when it is merged.
- Only GitHub Actions talks to Cloudflare. Never log in from a machine, never ask for its token in a chat: a person writes the secrets in GitHub.
- `Deploy` runs when `Checks` is green on `main` and the variable `CLOUDFLARE_DEPLOY` is `true`. Only Moncef decides to set it. Until then a merge publishes nothing.
- `Deploy` publishes, runs `scripts/smoke.mjs` on the live site, puts the previous version back when it fails, then updates the search.

## The day it goes live

1. The audit of `site-quality` is done, on the commit of `main`.
2. Moncef says yes. The variable is set, _Deploy_ runs.
3. Open the live site on a phone and a computer: home page in both languages, one article, the contact page, a page that does not exist, one old address.
4. The search answers with the new pages.
5. Merge the pull request of the release.

## Going back

- A bad version: the _Roll back_ step, or `wrangler rollback` from a workflow. It changes the version of the Worker, not the owner of the address.
- Back to the former site: give `www.maoudia.com` back to its Pages project, in Cloudflare, _Custom domains_. Keep that project until the new site has lived for a few weeks.

## A release

release-please keeps one pull request open with the next version and `CHANGELOG.md`, written from the Conventional Commits (`docs/runbooks/release.md`). A person merges it, once the site is live. The notes say what a visitor gains.
