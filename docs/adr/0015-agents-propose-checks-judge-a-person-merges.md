---
status: accepted
date: 2026-12-28
decision-makers: Moncef AOUDIA
---

# Agents propose, checks judge, a person merges

## Context and Problem Statement

Agents write most of this site, sometimes several at the same time. It speaks in the name of one person, and it must never say anything about the work of a client. Who decides that a change is good?

## Considered Options

- Agents propose, checks judge, a person merges
- A green change ships by itself, as in RetroBoard

## Decision Outcome

Chosen option: "Agents propose, checks judge, a person merges", because a placement on the radar, a claim or a tone speaks for Moncef AOUDIA, and no check can judge that in their place.

RetroBoard is an experiment in full automation, and this site does not present it as the goal for everyone. The need decides.

### Consequences

- Good, because an agent can work alone up to a pull request with a preview.
- Good, because a floor, a budget or a rule is never lowered to make a check green.
- Bad, because a change waits for one person. The exception is a small update of a development tool, which merges by itself when the required checks are green.
- Bad, because the checks and the skills are themselves code to maintain.

## More Information

- `AGENTS.md`, `.claude/skills/`, `openspec/`, and the checks in [quality.md](../quality.md).
- The owner can let the work of the agent merge by itself with the variable `AGENT_AUTOMERGE`. It is off, and turning it on for good calls for a new decision.
- What the site itself says about the three ways of working is in `shared/content/method-text.ts`.
