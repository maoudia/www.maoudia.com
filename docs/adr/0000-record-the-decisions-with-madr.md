---
status: accepted
date: 2026-12-28
decision-makers: Moncef AOUDIA
---

# Record the decisions with MADR

## Context and Problem Statement

The choices behind this site lived in the skills of the project and in commit messages. A skill says what to do today, not what else was possible. Where does a reader, a person or an agent, find why the site is built this way?

## Considered Options

- MADR 4.0 files in `docs/adr`, checked by a script
- The skills in `.claude/skills` alone, as before

## Decision Outcome

Chosen option: "MADR 4.0 files in `docs/adr`, checked by a script", because the format has a place for the options that were not taken, and it is the one RetroBoard already uses.

### Consequences

- Good, because a decision is one short file with a date and a status, and a change of mind leaves a trace.
- Bad, because the skills and the decisions can disagree: the decision says why, the skill says how, and both change in the same pull request.

## More Information

- The first records were written afterwards, from the code, the skills and the git history. Where no reason was found, they say so.
- `npm run adr:new`, `npm run adr:check`, `npm run adr:index`, in `scripts/adr`.
