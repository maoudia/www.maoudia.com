---
status: accepted
date: 2026-12-25
decision-makers: Moncef AOUDIA
---

# The draft of a message stays behind the hash

## Context and Problem Statement

A visitor or an agent can prepare a first message to Moncef AOUDIA. It says what a company needs, which may be private. How does the draft reach the contact page?

## Considered Options

- In the address, behind the `#`
- In the address, as query parameters
- Sent by the agent itself

## Decision Outcome

Chosen option: "In the address, behind the `#`", because a browser does not send that part to the server, so the draft is in no log of the site. An agent never sends a message, books or pays: it prepares, and a person reads, changes and sends.

### Consequences

- Good, because there is no form to protect and nothing to store.
- Good, because an agent can give the whole draft as one link.
- Bad, because the draft is encoded twice, since the router decodes it once, and each field stops at 600 characters.
- Bad, because `prepare_intro` over `/mcp` does send the words of the draft to the Worker, inside the request. The Worker keeps nothing of them.

## More Information

- `helloPath` in `shared/kernel/site.ts`, `app/pages/hello.vue`, the tool `prepare_intro`.
- The test « an agent prepares a message, and nothing is sent ».
