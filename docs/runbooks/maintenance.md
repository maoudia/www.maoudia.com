# Maintenance

## What runs by itself

| When       | What                                                            | What a person does                |
| ---------- | --------------------------------------------------------------- | --------------------------------- |
| Each night | `Nightly`: the live site, Firefox, WebKit, links to other sites | Reads it when it is red           |
| Monday     | `Security`: CodeQL, known vulnerabilities                       | Treats the alerts                 |
| Monday     | `Stars`: a pull request with the list behind `/stars/`          | Approves its workflows, merges it |
| Wednesday  | `Scorecard`: how the repository protects itself                 | Reads the _Security_ tab          |
| Each week  | Dependabot, with versions that are at least seven days old      | See below                         |

## Updates

- **Patch and minor of the development tools**: they merge by themselves when the required checks are green. This needs the ruleset and _Allow auto-merge_ ([repo-settings.md](repo-settings.md)). Without the ruleset, the workflow says so and does nothing.
- **What the site ships, major versions, actions**: a person reads the notes, opens the preview, and merges.
- A merge by the token of Actions starts no workflow on `main`. The next merge by a person runs the checks for both. To check at once, run _Checks_ by hand on `main`.
- **Node.js**: change `.node-version` and `@types/node` together.
- **Playwright**: its browsers follow its version, nothing else to change.

An alert is fixed, or explained in the alert. It is never closed without a reason.

## Once a quarter

- The tokens: who has them, when they end. Make them again rather than extend them.
- The settings, against [repo-settings.md](repo-settings.md).
- `openspec/changes`: a change nobody works on is finished or removed.
- The decisions in `docs/adr`: the ones that are no longer true get a successor.

## Give work to an agent

1. An issue with the need. The label `agent:spec` asks for a specification: a pull request that only adds `openspec/changes/<name>`.
2. Read it, correct it, merge it.
3. An issue _Task for an agent_ that names the change, with the label `agent:claude` or `agent:opencode`: a pull request with the code and the tests.
4. An agent reviews each pull request. `@claude` in a comment asks for a correction.
5. A person merges.

The agents sleep until their secret exists. To stop them, remove the secret.

`AGENT_AUTOMERGE` is a variable for the owner only. When it is `true`, a pull request that Claude opened, with commits of Claude only, merges once the required checks are green. The checks, the release and the deployment of `main` then start from that workflow.
