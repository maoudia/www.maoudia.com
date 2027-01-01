---
title: "Three ways to work. Your need decides"
description: "No AI, an agent beside you, or a software factory: four questions to choose, task by task, and when to move from one to the next."
date: "2026-12-25"
updated: "2027-01-01"
tags: ["AI Agents", "Software Factory", "OpenSpec", "AI-DLC"]
cover: levels
translation: "/fr/blog/trois-facons-de-travailler/"
---

"Should we put AI everywhere?" The question is too big. Asked about a single task, it becomes easy.

One company can work in three ways at the same time: without AI, with an agent beside the person, or with a line of agents. The skill is to know which one fits.

## Four questions

Think of one task your team does, and answer. The line shows who does what at each step.

::method-levels
::

These four questions are not there by chance:

- **Is the result clear?** If not, the agent guesses.
- **Can it be checked?** If not, nobody will know it was wrong. This question removes the most bad ideas.
- **Does the task come back often?** An automatic line has to be built and maintained. For a single use, it costs more than it gives.
- **Does a mistake cost a lot?** Then a person reads every change.

## Craft: no AI

It is a choice, not a delay. Deciding on an architecture under heavy constraints, settling a conflict between two needs, understanding why users give up: no test can check the answer, and being wrong is expensive.

A person can still use an agent to search. They do not hand over the decision.

## Boosted: a person with AI

The agent prepares, the person leads. It suggests a specification, writes a first version of the code, looks for faults. The person chooses, and reviews everything.

This is where I would start in most teams. Three habits help:

- changes small enough to be really reviewed
- rules written in the repository, that the agent reads for each task
- a test that fails before, and passes after

## Fusion: the software factory

Agents take a reviewed specification all the way to production. People set the need, the rules and the limits.

I pushed it the furthest on [RetroBoard](https://retroboard.maoudia.com), a project of mine, where a mistake costs little and is quickly repaired. It holds thanks to what surrounds the agents: [a pipeline that can say no](/blog/pipeline-for-agent-code/), and an automatic way back. I would not advise starting there on a critical system.

## Moving from one to the next

A task is not filed forever. It moves forward when the proof is there, and it can step back without shame.

```mermaid
stateDiagram-v2
  craft: Craft
  boosted: Boosted
  fusion: Fusion
  [*] --> craft
  craft --> boosted: we can check the result
  boosted --> fusion: reviews find nothing any more
  fusion --> boosted: an error got through
  boosted --> craft: the need is vague again
```

One simple rule: **only automate what you already do well**, and only after writing down how.

## What about OpenSpec and AI-DLC?

They are methods to organise the work with agents. They mostly serve the last two ways.

| | Craft | Boosted | Fusion |
|---|---|---|---|
| Short plan | Often enough | For a small change | Too light on its own |
| OpenSpec | Useful to keep a trace | People review the specification, then the code | The specification is the entrance of the line |
| AI-DLC v1 | Not a good fit | Rules the agent follows, a person approves each phase | Not a good fit: nothing forces the order of the steps |
| AI-DLC v2 | Not a good fit | An approval after each step | The construction can run alone, inside limits set before |

This is my reading, not a standard. Both methods are explained in [What AI changes in the way software is made](/blog/what-ai-changes-in-making-software/).

## Where to start

List ten tasks of your team, and run them through the four questions. You will probably get all three answers. Start with a task that is clear, frequent and harmless: it teaches you the most for the least risk.

The [Software factory](/software-factory/) page shows the whole line. And if you hesitate about a task, [describe it to me](/hello/).
