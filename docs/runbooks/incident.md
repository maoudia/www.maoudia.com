# Incident

The site has no account and no data of a visitor: an incident hides it, it loses nothing.

## How you find out

- `Uptime` tests the live site twice an hour, once `CLOUDFLARE_DEPLOY` is `true`, and opens an issue when it fails. `Deploy` tests each version before and after it goes live. GitHub sends an email when a run is red.
- Between the two, nothing watches. An external monitor on `https://www.maoudia.com/` is worth adding.
- Test it now, from any machine: `node scripts/smoke.mjs https://www.maoudia.com`

## First, bring the site back

1. Did it start after a publication? Go back to the earlier version ([deploy.md](deploy.md)). Look for the cause afterwards.
2. Is the whole Worker down, whatever the version? Go back to the former site, same runbook.
3. Is it Cloudflare or GitHub? <https://www.cloudflarestatus.com>, <https://www.githubstatus.com>. Wait, and do not deploy.

## Then, find the cause

| You see                                      | Likely cause                                         | Do                                                                                                                     |
| -------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Errors for everyone, images still answer     | The 100,000 requests a day of the free plan are used | Cloudflare, _Workers & Pages > maoudia > Metrics_. Block the source in _Security_. The count starts again at 00:00 UTC |
| Error 1102 on some pages                     | More than 10 ms of CPU in the Worker                 | Logs of the Worker, then go back a version                                                                             |
| `Deploy` is red on _Smoke test_              | The new version is bad, the old one is back          | Read which check failed. Fix it in a pull request                                                                      |
| `Deploy` is red on _Update the search_       | A secret of Algolia is missing or expired            | The site is live. The search still finds pages with `/index.json`                                                      |
| `Deploy` is red with an authentication error | The token of Cloudflare expired                      | A new token, in the secret `CLOUDFLARE_API_TOKEN`                                                                      |
| One visitor sees an old page                 | The offline copy of their browser                    | Reload, or clear the data of the site                                                                                  |
| Agents get HTML instead of Markdown          | The Worker does not run for this address             | `run_worker_first` in `wrangler.jsonc`                                                                                 |

Logs and traces: Cloudflare, _Workers & Pages > maoudia > Observability_.

## A secret has leaked

1. Revoke it where it was made (Cloudflare, Algolia, Anthropic), before anything else. Removing it from git is not enough.
2. Make a new one and write it in the secrets of GitHub.
3. Read the audit log of the service, and the last runs in _Actions_.

## Afterwards

Open an issue: what visitors saw, from when to when, the cause, and the test that would have caught it. Write that test.
