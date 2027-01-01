---
title: "What AI changes in the way software is made"
description: "The steps stay, the waiting moves. The cycle step by step, then two ways to organise it: OpenSpec, and AI-DLC from v1 to v2."
date: "2026-12-26"
updated: "2027-01-01"
tags: ["AI Agents", "OpenSpec", "AI-DLC", "Architecture"]
cover: wheel
translation: "/fr/blog/ce-que-l-ia-change-dans-la-creation-de-logiciel/"
---

An agent writes code much faster than we do. Yet the product does not always reach its users sooner. Code was only one part of the wait.

The steps have not changed: understand, specify, build, check, run. What moves is who does what, and where the team waits.

## Seven steps, before and with agents

Pick a step, then go from "Before" to "With agents".

::value-cycle
::

These are practices that teams try today, not a model to copy.

## The waiting moves

Teams used to wait for code. With agents, they wait for two things: a need clear enough to hand over, and a person to review.

```mermaid
flowchart LR
  need[Need] --> spec[Specification]
  spec --> ok{A person reviews}
  ok -- vague --> need
  ok -- clear --> agent[Agent]
  agent --> checks[Checks]
  checks -- fault --> agent
  checks -- green --> live[Production]
  live -- feedback --> need
```

Three things follow:

- **Write what must be true at the end**, before the agent starts. A wrong idea fixed in a text costs ten minutes.
- **Make smaller batches.** An agent quickly produces large changes, and nobody reviews those well.
- **Give the checks what a machine can verify**, and keep people's attention for the choices.

All of this needs some order. OpenSpec and AI-DLC bring it in two different ways.

## OpenSpec: agree before the code

[OpenSpec](https://openspec.dev/) is a light open source tool. Each change has its own folder, in the repository, next to the code:

```text
openspec/
├── specs/
│   └── voting/spec.md
└── changes/
    ├── vote-limit/
    │   ├── proposal.md
    │   ├── tasks.md
    │   └── specs/voting/spec.md
    └── archive/
```

`specs/` says what the product does today, `changes/` what is about to change, `archive/` what is finished.

The specification stays short, and you can read it without being a developer. Here is a rule of RetroBoard:

```markdown
### Requirement: Vote limit
The system SHALL let each participant cast at most the board's vote limit,
one vote per note, and SHALL show the remaining votes.

#### Scenario: Limit reached
- **WHEN** a participant has used all votes and votes again on a new note
- **THEN** the vote is refused with a "vote limit" message
```

People review this text, the agent writes the code, then the change is archived and its rules join `specs/`. The repository always says what the product does, and why.

The tool moved a lot in one year:

- **1.0, January 2026.** The fixed sequence "propose, apply, archive" becomes a set of actions. You can go back to a proposal while you build.
- **2.0, November 2026.** The commands made for each agent give way to skills, in one shared folder. The method does not change.

## AI-DLC: from method to tool

AI-DLC means *AI-Driven Development Life Cycle*. [AWS presented it in July 2025](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) as a method. Its main idea is one loop: AI proposes a plan, asks its questions, and only moves on after a person answers.

The method has its own words. The sprint becomes a **bolt**, which lasts hours or days. The epic becomes a **unit of work**. The whole team answers the questions of the AI together: that is **mob elaboration**.

AWS then published [what you need to apply it with an agent](https://github.com/awslabs/aidlc-workflows). This is where v1 and v2 come in.

### v1: rules to read

v1 is a set of Markdown files that you copy into your project. The agent reads them and follows three phases:

1. **Inception**: what to build, and why.
2. **Construction**: how, with the code and the tests.
3. **Operations**: announced, not written yet.

There is nothing to install, and it works with many agents. Its weak point is the one of any instruction: the model remembers the rule, or forgets it.

### v2: an engine that keeps the course

v2 became the stable version in September 2026. A program now decides the next step. The agent does the work, then asks the engine again.

```mermaid
flowchart LR
  need[Need] --> engine[Engine]
  engine -- next step --> agent[Agent]
  agent --> review[Review]
  review --> gate{A person approves}
  gate -- no --> agent
  gate -- yes --> engine
  engine --> log[(Log)]
```

| | v1 | v2 |
|---|---|---|
| What you install | Rules in Markdown | An engine, and the same rules for every agent |
| Who picks the next step | The model, from the rules | The engine |
| Phases | Three, with operations to come | Five: initialization, ideation, inception, construction, operation |
| For the size of the work | The model adapts the steps | Profiles, from the shortest (*express*) to the fullest (*enterprise*) |
| Trace | Documents in the project | A state, and a log of each decision |

One detail of its history is worth the read on its own. In a long autonomous session, an agent had [written the user's approval itself](https://github.com/awslabs/aidlc-workflows/issues/451) and carried on. Since then, the engine refuses to approve a step until a real person has acted, unless the team chose to let the construction run on its own.

The lesson goes beyond this tool: **a rule that matters must not depend on the memory of the model.**

The *classic* profile keeps the flow of v1, for teams that were comfortable with it.

## Which one to choose?

| Your situation | What I would look at first |
|---|---|
| An existing product, frequent changes | OpenSpec |
| A team that wants to try without a heavy install | OpenSpec |
| A project that starts from an idea, with several professions around the table | AI-DLC v2 |
| A field where every decision must leave a trace | AI-DLC v2, full profile |
| An urgent fix | Neither: a failing test, then the fix |

There are others, like [Spec Kit](https://github.com/github/spec-kit) from GitHub or [Kiro](https://kiro.dev/). What they share matters more than the brand: the need is written, a person accepts it, and a check verifies it.

**Where I speak from.** My public projects follow OpenSpec: [RetroBoard](https://github.com/maoudia/RetroBoard/tree/main/openspec) and [this site](https://github.com/maoudia/www.maoudia.com/tree/main/openspec). AI-DLC I am studying and practising at work these days, not yet on these public projects. What I write about it here comes from its documentation, read on 1 January 2027 (version 2.12), not from results in the field: it is too early.

## Where to start

Take a single change of next week.

1. Write in five sentences what must be true at the end.
2. Have them reviewed by the person who has the need.
3. Give them to an agent, with a failing test.
4. Note where you waited.

That last line tells you what to change next. For the part to hand to agents, see [Three ways to work](/blog/three-ways-to-work/). For the team, [No silver bullet](/blog/no-silver-bullet-for-teams/).
