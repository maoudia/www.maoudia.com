# Settings of the repository

What files cannot hold. The owner applies it once, then keeps this page true.

## 1. Labels

The gate and the agents read them. `Stars` fails without `no-spec`.

```bash
gh label create no-spec --color c5def5 --description "Changes no behaviour: no specification needed"
gh label create agent:spec --color 2b7fff --description "An agent writes the specification"
gh label create agent:claude --color 2b7fff --description "Claude builds the change"
gh label create agent:opencode --color 2b7fff --description "OpenCode builds the change"
```

## 2. Pull requests

_Settings > General > Pull Requests_

- Allow squash merging only, with _Pull request title and description_ as the message.
- Allow auto-merge. It does nothing by itself: a workflow or a person asks for it on a pull request.
- Automatically delete head branches.

## 3. Rules of `main`

_Settings > Rules > Rulesets > New branch ruleset_, named `main`, active, on the default branch.

- Restrict deletions, block force pushes, require a linear history.
- Require a pull request, with no approval while one person maintains the site: nobody can approve their own pull request. Merge method: squash.
- Require these checks, with these exact names:

| Workflow | Required check                                                                        |
| -------- | ------------------------------------------------------------------------------------- |
| Checks   | `Lint, layers, duplicates, decisions, specifications`                                 |
| Checks   | `Types, unused code, build, links, size, agents`                                      |
| Checks   | `Rules (coverage, mutations)`                                                         |
| Checks   | `Browser (desktop, 1 of 3)`, `Browser (desktop, 2 of 3)`, `Browser (desktop, 3 of 3)` |
| Checks   | `Browser (phone, 1 of 3)`, `Browser (phone, 2 of 3)`, `Browser (phone, 3 of 3)`       |
| Checks   | `Lighthouse budget`                                                                   |
| Checks   | `Conventional Commits`                                                                |
| Checks   | `Specification gate`                                                                  |
| Checks   | `Workflow lint (actionlint, zizmor)`                                                  |
| Security | `CodeQL`                                                                              |
| Security | `Dependency review`                                                                   |
| Security | `Known vulnerabilities in what the site ships`                                        |

- Bypass: _Repository admin_, for pull requests only. For an emergency.

Do not require `Preview`, `Review` or `Scorecard`: they do not run on each pull request. When a job is renamed, change its name here and in the ruleset in the same hour, or no pull request can merge.

GitHub offers a name once it has seen it run: open the pull request first, then write the ruleset.

## 4. Actions

_Settings > Actions > General_

- _Workflow permissions_: **Read repository contents and packages permissions**. Each workflow asks for the rest itself.
- **Allow GitHub Actions to create and approve pull requests**: on. `Release` and `Stars` open pull requests.
- _Approval for running fork pull request workflows_: at least first-time contributors.

## 5. Secrets and variables

_Settings > Secrets and variables > Actions_

| Secret                          | For                      | Without it                       |
| ------------------------------- | ------------------------ | -------------------------------- |
| `CLOUDFLARE_ACCOUNT_ID`         | `Preview`, `Deploy`      | No preview, no publication       |
| `CLOUDFLARE_API_TOKEN`          | `Preview`, `Deploy`      | The same                         |
| `HUGOXPARAMSXALGOLIA_APPID`     | `Deploy`, the search     | The last step of `Deploy` is red |
| `HUGO_ALGOLIA_ADMIN_APIKEY`     | `Deploy`, the search     | The same                         |
| `HUGOXPARAMSXALGOLIA_INDEXNAME` | `Deploy`, the search     | The same                         |
| `CLAUDE_CODE_OAUTH_TOKEN`       | `Claude`, `Agent review` | These agents sleep               |
| `ANTHROPIC_API_KEY`             | `OpenCode`               | It sleeps                        |

| Variable            | Value            | Default                                       |
| ------------------- | ---------------- | --------------------------------------------- |
| `CLOUDFLARE_DEPLOY` | `true`           | Nothing is published ([deploy.md](deploy.md)) |
| `AGENT_AUTOMERGE`   | `true`           | A person merges                               |
| `OPENCODE_MODEL`    | `provider/model` | OpenCode sleeps                               |

To wake Claude: install the [Claude GitHub App](https://github.com/apps/claude) on this repository only, run `claude setup-token`, and write the result in the secret. To wake OpenCode: install its GitHub App, then add its secret and its variable. Both use a paid account.

`HUGO_VERSION`, `NODE_VERSION`, `RUBY_VERSION` and `HUGOXPARAMSXALGOLIA_APIKEY` belong to the former site. Remove them when it is gone.

## 6. Security

_Settings > Advanced Security_

- Private vulnerability reporting: `SECURITY.md` sends people there.
- Dependency graph, Dependabot alerts, Dependabot security updates.
- Secret scanning, with push protection.
- CodeQL: leave the default setup **off**. `security.yml` does it, and GitHub refuses both.

## 7. Environments

_Settings > Environments > production_: allow the branch `main` only. A required reviewer there asks for a click before each publication.
