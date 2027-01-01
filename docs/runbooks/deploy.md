# Deploy

Only GitHub Actions talks to Cloudflare ([ADR-0011](../adr/0011-publish-only-from-github-actions.md)). Nobody deploys from a machine.

## What happens by itself

- **Pull request**: `Preview` uploads a version of the Worker, tests it, and writes its address in a comment. It is not the live site.
- **Merge on `main`**: when `Checks` is green, `Deploy` takes the pages that `Checks` built, and refuses them if their signature does not name `main` and this commit. It uploads them as a version that nobody sees, tests it, puts it live, tests the live site, and sends the pages to the search index. If the first test fails, the live site has not moved. If the second fails, the previous version comes back. Both leave the run red.
- **Twice an hour**: `Uptime` tests the live site. An issue opens when it fails twice in two minutes, and closes when the site answers again.
- `Deploy` does nothing while the repository variable `CLOUDFLARE_DEPLOY` is not `true`. Only the owner sets it.

## Before the first publication

1. The secrets of [repo-settings.md](repo-settings.md) exist. The token of Cloudflare needs _Workers Scripts: Edit_ on the account and _Workers Routes: Edit_ on the zone `maoudia.com`.
2. The three secrets of the search exist too, `HUGOXPARAMSXALGOLIA_INDEXNAME` included. Without them the site is published but the last step is red.
3. The audit of `.claude/skills/site-quality/SKILL.md` is done on the newest commit of `main`, and its `Checks` is green.
4. The former site is still there, as a Pages project of Cloudflare. Do not delete it: it is the way back.

## The first publication

1. GitHub, _Settings > Secrets and variables > Actions > Variables_: set `CLOUDFLARE_DEPLOY` to `true`.
2. _Actions > Deploy > Run workflow_, on `main`. It takes over the address `www.maoudia.com`.
3. Only if _Deploy_ says that the address belongs to another project: Cloudflare, the Pages project that serves `www.maoudia.com`, _Custom domains_, remove it, and run _Deploy_ again.
4. Open the live site on a phone and a computer: the home page in both languages, an article, the contact page, a page that does not exist, an old address, the search.
5. Merge the release pull request ([release.md](release.md)).

The first deployment has no earlier version to roll back to. If it fails, go back to the former site.

## The next ones

Merge. To publish the same commit again, run _Deploy_ by hand on `main`. The built pages are kept for 30 days: after that, run _Checks_ on `main` first. To stop publishing, set `CLOUDFLARE_DEPLOY` to `false`: the live site stays as it is.

## Go back to an earlier version

1. Set `CLOUDFLARE_DEPLOY` to `false`, so that the next merge does not bring the fault back.
2. Cloudflare, _Workers & Pages > maoudia > Deployments_: choose the last good version, then _Rollback_. Pages and Worker go back together.
3. Revert the faulty pull request, merge the revert, set the variable to `true` again.

A rollback changes neither the search index nor the owner of the address.

## Go back to the former site

1. Set `CLOUDFLARE_DEPLOY` to `false`.
2. Cloudflare, _Workers & Pages > maoudia > Settings > Domains & Routes_: remove `www.maoudia.com`.
3. Cloudflare, the former Pages project, _Custom domains_: add `www.maoudia.com`, and wait until it is active.
4. Open the site in a private window. A browser that has seen the new site may keep its offline copy: reload it once.

Keep the Pages project until the new site has lived for a few weeks.
