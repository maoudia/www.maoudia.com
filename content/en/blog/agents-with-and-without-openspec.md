---
title: "Two projects, two ways to work with agents"
description: "RetroBoard writes a full specification for every change. LMKit Studio writes a short plan and lets the tests judge. Agents write the code of both."
date: "2026-12-25"
updated: "2026-12-25"
tags: ["AI Agents", "OpenSpec", "Rust", "Architecture"]
cover: paths
translation: "/fr/blog/des-agents-avec-et-sans-openspec/"
---

Agents write most of the code in two of my public projects. I guide them in two different ways, on purpose, to see what each one gives.

- [RetroBoard](https://github.com/maoudia/RetroBoard) is an encrypted board for team retrospectives, in TypeScript. Every feature goes through [OpenSpec](https://github.com/Fission-AI/OpenSpec).
- [LMKit Studio](https://github.com/maoudia/litertlm-tools), from the `litertlm-tools` repository, runs language models on your own machine, in Rust. It does not use OpenSpec.

```mermaid
flowchart TB
  subgraph one [RetroBoard]
    direction LR
    a1[Proposal] --> a2[Specification] --> a3[Tasks] --> a4[Code] --> a5[Archive]
  end
  subgraph two [LMKit Studio]
    direction LR
    b1[Short plan] --> b2[Code] --> b3[Coverage] --> b4[Mutation tests]
    b4 -- something survived --> b2
  end
  one ~~~ two
```

## RetroBoard: the specification is the contract

A change starts with a folder: a proposal, the requirements with their scenarios, a design, and a list of tasks. I review it before any code exists. Then an agent takes one group of tasks and opens one pull request.

The rule is checked by the pipeline. A pull request that adds a feature or fixes a bug has to name its change, or it does not merge.

By late December 2026, after two months, the repository holds 175 finished changes, and 55 architecture decisions next to them. An agent that arrives with no memory can read why the board has no server storage, and which options I refused.

It has a price, and I wrote it down in [the decision itself](https://github.com/maoudia/RetroBoard/blob/main/docs/adr/0009-openspec-spec-driven-workflow.md): specifications must be kept in step with the code, and archived. Agents also start changes faster than anyone finishes them. So a check counts the unfinished ones, and fails above a ceiling that can only go down.

## LMKit Studio: the proof is the contract

Here a piece of work starts with one Markdown file. It says the goal, what must not change, and the cases a reviewer should look at first. For larger features there is a short design before it, with a section I like: "Must never happen".

> A command runs without the user pressing Enter or allowing it.

Nothing in the pipeline asks for that file. What the pipeline asks for is proof:

- every line of the core and of the command line is covered by tests
- a tool breaks the code on purpose, and the tests of the core have to notice every time
- the parsers that read outside data receive random input every night

The score of the second check is stored in the repository, and a run below it fails. When the first campaign started, 57 deliberate errors went unnoticed in the core. Today there are none.

This is what made a large change possible. The desktop app was a web view built with Tauri and Svelte. The plan to replace it with a native interface is dated 22 December, and the change landed on the 23rd. The plan kept the layer below the interface untouched, with its tests, so the agents had something firm to stand on.

## What each one is good at

| | Full OpenSpec | Short plan and hard proof |
|---|---|---|
| I review | The specification, before the code | The plan, then the evidence |
| The memory of the project | Specifications and decisions | Tests and a few plans |
| It catches | The wrong feature | The wrong behavior |
| It costs | Documents to keep up to date | Tests to write and long runs |
| It suits | Many features, many agents, rules that must hold | One product, one person, a clear technical core |

Neither one replaces the other. A mutation test never says that a feature should not exist. A specification never says that a test checks nothing.

This is not a scientific comparison: the products, the languages and the ages of the two projects differ.

## Where I would start

If several people or several agents work on the same product, start with specifications. The question "what did we decide?" will come every day.

If you have one well-defined component, start with the tests. Give the agent a page of constraints and a check it cannot talk its way around.

In both cases, the rule has to live in the pipeline. An instruction in a file is advice. A check that fails is a rule. I describe the ones of RetroBoard in [A pipeline that can say no to agents](/blog/pipeline-for-agent-code/).
