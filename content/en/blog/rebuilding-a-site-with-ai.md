---
title: "I rebuilt my site with AI, from the idea to production"
description: "How I rebuilt this site with agents: specifications, checks that can say no, three materials to choose from, and a page that composes itself for each visitor."
date: "2027-01-01"
updated: "2027-01-01"
tags: ["AI Agents", "Generative UI", "MCP", "Nuxt"]
cover: compose
translation: "/fr/blog/reconstruire-un-site-avec-l-ia/"
---

2027 is a turning point. AI is not going away. The question is no longer "should we use it?" but "how do we get the most out of it and stay in charge?".

I answered on the project I know best: this site. I started again from a blank page. Agents, mostly Claude Code, wrote the code. I kept the need, the choices and the right to say no.

## The road of an idea

Every change takes the same road, from the color of a button to the MCP server.

```mermaid
flowchart LR
  idea[Idea] --> spec[Specification]
  spec --> agent[Agent]
  agent --> tests[Tests and checks]
  tests -- fault --> agent
  tests -- green --> me[Me, looking at it]
  me -- not yet --> spec
  me -- yes --> cf[Cloudflare]
  cf --> live[Live]
```

1. **I describe what should change for the visitor**, in a few sentences.
2. **The specification pins it down** with [OpenSpec](https://openspec.dev/): a behaviour, then the test that proves it. A specification without a test does not pass. [The ones of this site are public](https://github.com/maoudia/www.maoudia.com/tree/main/openspec/specs), with [each change](https://github.com/maoudia/www.maoudia.com/tree/main/openspec/changes/archive).
3. **The agent writes** the code and the tests. Skills, kept in the repository, remind it of my decisions: the voice of the site, the colors, what stays confidential.
4. **The checks decide**: types, architecture, security, accessibility, browsers.
5. **I look at the result**, on a phone and on a large screen. This is where I say no most often.

An accepted change goes live by itself. I described this kind of pipeline [in another article](/blog/pipeline-for-agent-code/).

## Three materials, and the rest made to measure

I did not want to pick a style for the visitor. So I made three clear choices, and left the settings to the person who is looking.

- **Glass**: a drop of color behind a frosted plate. Light and bright.
- **Soft**: one surface, shaped by light. Gentle, almost something to touch.
- **Matte**: ink on paper, with a flat shadow. Direct and very readable.

Turn the dials: the whole page follows you, and the site remembers.

::look-try
::

The hour moves the sun, the hue changes the sky, and motion goes down to zero. Three materials, by day and by night, make six versions of each page to keep readable. A machine checks the contrast of the main ones at every change. By hand, I would have given up.

## A page that composes itself for you

Changing the colors still gives everyone the same page. The next step is called **generative UI**: the interface is built from what the person asks for.

Write "we sell internet plans and our checkout loses customers". Symbiose, the assistant of the site, composes a page with an eligibility simulation to play with, the role where I worked on this subject, and the proof that goes with it.

[**Try it with your need**](/made-to-measure/)

A language model can invent, and a page about my career cannot afford that. So I split the roles:

```mermaid
flowchart LR
  need[Need] --> model[Model of your choice]
  need --> rules[Rules without AI]
  model --> blocks[Blocks picked]
  rules --> blocks
  blocks --> check[Checks]
  check -- unknown block --> gone[Left out]
  check -- known block --> page[Page made to measure]
```

**The model picks the blocks and their order. It writes no fact.** It answers with lines like these:

```json
{"kind":"lab","id":"address"}
{"kind":"role","id":"nordnet"}
{"kind":"strengths","lobe":"value"}
{"kind":"contact"}
```

The site reads each line as soon as it is complete, drops what it does not know and draws the block with its own words. A hallucination becomes a line that is ignored.

## Your model, or none

There is no model on my server. You can connect yours: LM Studio, Ollama, oMLX, or an online provider. Your browser talks to it directly.

```mermaid
sequenceDiagram
  participant V as Visitor
  participant S as Symbiose
  participant M as Local model
  V->>S: My need
  S->>M: The need and the list of blocks
  M-->>S: One block per line
  S-->>V: The page fills up
  Note over V,M: Without a model, rules pick the blocks.
```

I tried it on my computer, with oMLX and two light models, LFM3 VL and LFM3 Omni, with 2 billion parameters each. They taught me two things:

- **A small model copies.** LFM3 VL repeated the example of my instructions, whatever the need. I replaced the example with a draft, made by the rules for that exact need.
- **A small model embroiders.** Next to the right blocks, LFM3 Omni added flattering sentences, wrong dates, and my name misspelled. The site keeps the name of the block and throws the sentence away.

It is the best proof that splitting the roles is useful. Once the model is loaded, the page is composed in less than three seconds, and nothing is sent over the internet.

## The same site for agents

A visitor can also send their agent. The site opens three doors to it, on the same content.

```mermaid
flowchart LR
  person[Visitor] --> page[Pages]
  browser[Agent of the browser] --> webmcp[WebMCP]
  remote[Remote agent] --> mcp[MCP server]
  webmcp --> page
  page --> md[Markdown files]
  mcp --> md
```

- **WebMCP** lends the tools of the page to the agent of the browser. It can change the material, light up the [skills map](/mind/) or compose a page made to measure, in front of you.
- **The MCP server** answers from afar: it searches, reads, and compares a job description with my career. A recruiting agent also finds what is missing, then hands its recruiter [a page made for the job](/connect/#hire-with-an-agent).
- **The Markdown** of each page is enough for the others.

None of these tools sends a message for me or for you. An agent prepares, a person sends. The details are in [One website, two readers](/blog/website-for-people-and-agents/).

## What went wrong

- **The first 3D character was ugly.** I threw away several versions before Symbiose, a simple ball in two colors.
- **One animation was too violent.** I took it out. An agent is happy to add. Removing is my job.
- **An unstable speed check blocked a release.** The same site got a good score, then a bad one, depending on the machine that measured. I made the home page lighter and kept the threshold.
- **The perfect score everywhere did not come.** Lighthouse gives 100 to the home page on a computer. On a phone, the score stays just below and moves.

## What I keep from it

AI changed my speed, not my responsibility. The time I saved on code went into choices: what to show, what to remove, what to forbid.

If you want to get the most out of it in 2027, start by writing what must be true at the end, and by building what can say no. The rest goes fast.

The [code of the site](https://github.com/maoudia/www.maoudia.com) can be read by anyone. And if you have a project in mind, [let's talk](/hello/).
