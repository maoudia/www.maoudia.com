---
title: "One website, two readers"
description: "How this site answers people with 3D and agents with plain text, from the same Markdown files, on the free plan of Cloudflare."
date: "2026-12-25"
updated: "2026-12-25"
tags: ["AI Agents", "MCP", "Cloudflare", "Nuxt"]
cover: readers
translation: "/fr/blog/un-site-pour-humains-et-agents/"
---

A recruiter who opens this site sees glass, a game and dials to change the light. The agent that sorts candidates for that recruiter wants none of it. It wants dates, names and facts, in as few tokens as possible.

I did not want two websites. This one has a single source, Markdown files, and several ways to read them.

```mermaid
flowchart LR
  md[Markdown files] --> build[Nuxt build]
  build --> html[HTML pages]
  build --> raw[Markdown pages]
  build --> json[index.json and resume.json]
  person((Person)) --> html
  agent[Agent] --> raw
  agent --> mcp[MCP server]
  mcp --> json
```

## The same address, two answers

An agent often gets a link from its user, and that link points to a page made for people. HTTP solved this long ago: the request says which format it prefers.

```bash
curl -H "Accept: text/markdown" https://www.maoudia.com/work-with-me/
```

A function at the edge looks at this header before it answers:

```mermaid
sequenceDiagram
  participant A as Agent
  participant F as Function
  participant S as Static files
  A->>F: GET /work-with-me/, Accept: text/markdown
  F->>S: GET /raw/work-with-me.md
  S-->>F: Markdown
  F-->>A: text/markdown, Vary: Accept
  Note over F: A browser never asks for Markdown, so it gets the page.
```

Two details matter:

- `Vary: Accept` tells every cache that the same address has two versions. Without it, a person could receive the text made for an agent.
- The preference has a weight. `text/html, text/markdown;q=0.5` means "HTML if you have it", so the function compares the weights instead of looking for a word.

## A tool that answers the real question

Reading pages is slow when the question is "does this person fit my job?". So the site also has an MCP server, and its first tool takes the job description:

```bash
claude mcp add --transport http moncef https://www.maoudia.com/mcp
```

`match_role` compares the technologies in the text with my roles. It returns the time behind each one, and **the ones I have no evidence for**. That last part is deliberate. An agent that finds only praise has to doubt all of it. An agent that reads "AWS: no evidence on this site" can trust the rest.

The tool does not use a model. It reads names with regular expressions and adds up months. The answer is the same every time, it costs nothing, and I can test it.

## Why the server is so small

In the 2026 version of the protocol, each request stands alone: no session, no handshake. That suits a function that starts, answers and disappears. The whole transport fits in one file.

The protocol asks for one thing that is easy to miss. Some fields of the body are repeated in the headers, so that a gateway can route a call without reading it. The server must compare both and refuse a request where they differ. Otherwise a gateway could allow `search_site` while the body calls something else.

## One file per role

The game on the [journey page](/experience/), the timeline under it, `resume.json` and the MCP server all read the same folder:

```yaml
title: "Rust developer"
company: "Massa Labs, Paris"
start: "2022-10"
end: "2023-12"
world: chain
stack: [Rust, gRPC, Tonic, Protobuf]
```

When I add a role, the game gets an island, the skills land on the road, and agents see the new dates. I cannot forget one of them.

## What I left out

There is no chat with a model that speaks for me. It would be impressive for a minute, and one day it would invent a project I never did. Visitors who want a conversation can bring their own agent, and it will work from what I published.

The tools to connect yours are on the [connect page](/connect/).
