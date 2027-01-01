---
title: "Software factory"
description: "From the need to production: which part goes to agents, which part stays with people, and the process, agility and security that hold it together."
translation: "/fr/software-factory/"
---

In 2027, writing code is the cheap part. A software factory is everything around it that turns a need into something customers use: the specification, the checks, the security, the release, and the people who decide. Companies need that whole chain, and they rarely need the same one for every task.

## Three ways to work, side by side

::method-levels
::

## The same steps, a new rhythm

The software development lifecycle (SDLC) has not changed its steps. What changes is who does each one, and how long people wait between two of them.

- **SDLC**: need, design, build, test, release, run. Every team already has one, written down or not.
- **SDD, specification-driven development**: the specification comes first, people review it, and agents build from it. A wrong idea costs ten minutes instead of ten days.
- **AI-DLC, AI-driven development lifecycle**: a method published by AWS in 2025. AI proposes plans and work through three phases (inception, construction, operations), and people approve at each gate. [What changed from v1 to v2](/blog/what-ai-changes-in-making-software/#ai-dlc-from-method-to-tool).
- **Software factory**: the steps run as one line, with checks that block and a release that needs no hand when everything is green.

```mermaid
flowchart LR
  need([Need]) --> spec[Specification]
  spec --> ok{A person reviews}
  ok -- clear --> build[Agents build]
  ok -- vague --> need
  build --> checks[Tests, security, architecture]
  checks -- fault --> build
  checks -- green --> release[Release]
  release --> live[Production]
  live -- what users say --> need
```

## In production, not on slides

### RetroBoard: how far can it go?

An experiment with a [real product](https://retroboard.maoudia.com), as automatic as possible:

- every change starts from a written specification: people discuss the behaviour, not the code
- agents write the code from it, and an idea in the morning is often live the same day
- one agent writes, another one reviews, and the pipeline has the last word
- a green change merges, ships and gets its version number on its own, and a failed deployment goes back by itself
- a person holds the need, the architecture and the rules, and each big decision is written with its reasons

[The pipeline, gate by gate](/blog/pipeline-for-agent-code/).

::spec-line
::

### With a client: one step at a time

A company with critical systems does not start there. As a tech lead: specification-driven development on one subject first, shared skills so that everyone's agent follows the same steps, and people who review the specification before any code. [More about this role](/experience/#tech-lead).

### LMKit Studio: another road

A desktop app in Rust, also written entirely by agents. No specification: a person gives instructions while exploring, and the whole is held by tests that must catch every deliberate error in its core. [The two methods compared](/blog/agents-with-and-without-openspec/).

## The work around the code

It rarely appears in a job title, and it decides if a product lives.

### Agility

Scrum in the daily work: planning, refinement, daily, retrospective. Agents make the build faster, so the rhythm moves elsewhere: smaller changes, more frequent reviews of the need, and a limit on work in progress, because people are now the ones who wait in line. RetroBoard exists because retrospectives matter.

### Process

- a definition of ready: an agent only takes a task that names its goal, its limits and its tests
- decisions written with their reasons, so that nobody argues twice
- a release that is boring: small, frequent, reversible

### Security

- least privilege for people, services and agents
- secrets out of the code, dependencies watched, repositories hardened
- text from outside is data, never an instruction: an agent that reads a comment must not obey it
- a person approves what is hard to undo

### Operations

Dashboards that show what users feel, alerts that someone can act on, and incidents that end with a lesson in the code.

## The words of 2027, and what is behind them

| Word | In plain words | Where it was done |
|---|---|---|
| Software builder, app builder | One person takes a product from the idea to its users, with agents | RetroBoard, LMKit Studio |
| Product engineer | The engineer starts from the user, not from the ticket | [RetroBoard](https://retroboard.maoudia.com) |
| Agentic engineering | Design the work of agents: tools, limits, checks | [MCP servers and rules](/agents/) |
| Context engineering | Give an agent what it needs to know, and nothing more | Shared skills and instructions, in a client's team and in public projects |
| Harness engineering | The tools, permissions and tests around the model | [A pipeline that can say no](/blog/pipeline-for-agent-code/) |
| Human in the loop | A person approves what matters | [Rules for MCP tools](/blog/designing-mcp-tools/) |
| SDD | The specification before the code | RetroBoard, and a client's team |
| AI-DLC | AI plans and builds, people approve at each gate | Same principles, applied with OpenSpec |
| DevSecOps, platform engineering | Delivery, security and operations as one job | Terraform, Kubernetes, CI/CD, in a client's team and in public projects |

## Where to start

Take one task that comes back often, that a test can check, and that costs little if it goes wrong. Do it yourself once more and write down each step. That page is your first specification. [We can do it together](/work-with-me/).
