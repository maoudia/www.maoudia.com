---
title: "No silver bullet for teams"
description: "Scrum, squad, platform or small cell: what may change when agents arrive, what stays, and how to try without reorganising everything."
date: "2026-12-26"
updated: "2027-01-01"
tags: ["AI Agents", "Agile", "AI-DLC", "OpenSpec"]
cover: teams
translation: "/fr/blog/pas-de-recette-miracle-pour-les-equipes/"
---

"How do we organise a team that works with agents?" I wish I had one answer. I do not, and I am wary of those that fit on a poster.

The same way of working does not suit every company, nor every project. So let us start from teams you already know.

## Four teams, three ways to work

Pick a way of working, and see what may move in each team.

::team-shapes
::

These are ideas to discuss, not rules. One thing stays the same from one drawing to the next: the people are always there.

## What stays with the team

- **Choosing.** An agent suggests ten solutions. Deciding which one is worth it is still a discussion.
- **Answering for what runs.** When the service goes down at night, nobody calls an agent to ask who is responsible.
- **Passing it on.** If agents take every simple task, you need another plan for how a beginner learns. Reviewing the work of an agent in pairs is a good exercise.
- **Saying what is wrong.** The retrospective matters more when the pace goes up.

## Where the team starts to wait

When building gets faster, the bottleneck moves. It is often in one of these four places:

```mermaid
flowchart LR
  need[Need] --> build[Build]
  build --> review[Review]
  review --> live[Release]
  live --> users[Users]
```

| You wait for | What you see | A first thing to try |
|---|---|---|
| A clear need | The agent quickly builds the wrong thing | Five sentences, reviewed before the start |
| A review | Pull requests pile up | Smaller changes, and a limit on work in progress |
| A release | Everything is ready, nothing ships | A simple way back, then more frequent releases |
| Feedback | You ship without knowing if it helps | One question to the users with each release |

Adding agents before the bottleneck only makes it bigger.

## What OpenSpec and AI-DLC ask of a team

Tools are not neutral: each one assumes a way to talk to each other.

- **OpenSpec** mostly asks for a review. The change is written, someone accepts it, at the time that suits them. It fits a team spread over several places, or a product that moves in small steps.
- **AI-DLC** asks for time together. Business and technology answer the questions of the AI in the same room, then work in cycles of a few hours or days. It fits a new start, if the right people can really make the time.

A Scrum team can keep its sprints and adopt one or the other for a single subject. Nothing forces you to change your vocabulary. I explain both methods, and what changes between v1 and v2 of AI-DLC, in [What AI changes in the way software is made](/blog/what-ai-changes-in-making-software/).

## Try without reorganising everything

1. **Take one subject**, not a whole team. A real one, with a user at the end.
2. **Write down what worries** each person before you start. It is the best list of checks.
3. **Keep the same rituals** during the trial. Otherwise you cannot tell what helped.
4. **Look at it together** after a few weeks: where did we wait, what broke, who learned what?
5. **Keep, adapt or stop.** Stopping is a good result if the team can say why.

I do not believe in an ideal team of 2027. I believe in a team that can say why it works the way it does. If you want to talk about yours, [write to me](/hello/).
