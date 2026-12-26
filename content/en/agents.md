---
title: "AI agents and MCP"
description: "How I design the tools agents use, the rules they follow, and the checks that let a team rely on their work."
translation: "/fr/agents/"
---

An agent is only as good as what surrounds it: the tools it can call, the instructions it reads, the tests that catch its mistakes, and the person who decides. That surrounding work is software engineering, and it is what I do.

## MCP servers

The Model Context Protocol (MCP) is a standard way to give an agent access to a system. Here is the same request with two servers. Try both.

::mcp-demo
::

These are the rules I follow when I design one:

- **Start from the task.** I list what people want to get done, then write the few tools that do it. An API has one endpoint per object. An agent needs one tool per decision.
- **Answer in plain words.** A tool returns "delivered 6 days late", and the agent does not have to guess what status 3 means.
- **Make errors useful.** An error says what to call next, so the agent recovers by itself.
- **Separate reading from changing.** Reading is free. A change that others will see stops and waits for a person.
- **Do not trust the text that comes back.** A comment or an email can contain instructions. The tool marks it as data, and the approval step protects you when the agent is fooled anyway.
- **Test tools like any other code.** The definitions are plain data and functions, so they run in unit tests, without a model.

I explain each rule with real code in [this article](/blog/designing-mcp-tools/).

### Check your own tools

Paste the definitions of your tools, and see what an agent would struggle with. An agent can run the same check on this page with the `review_mcp_tools` tool.

::tool-review
::

## A codebase agents can work in

Most teams start with the agent. I start with the repository, so that a change goes the way of this example: the agent writes, a test fails, the agent fixes it, and you decide.

::review-demo
::

### Three safeguards

Agents are fast, and speed alone only ships mistakes sooner. Switch a safeguard off and see what reaches production.

::agent-team
::

What it takes:

- **Instructions** that are short, kept next to the code, and corrected when an agent gets something wrong
- **Specifications** written before the code, so the agent and the reviewer read the same contract
- **Fast tests**, and mutation tests that check the tests themselves
- **Automatic checks** for architecture, security and licenses, so a person does not spend their review on them
- **A release** that a person decides

## Where I practise this

### ADEO

As a tech lead on pricing platforms, I am designing an MCP server that lets agents turn pricing results into charts and decision pages. I also brought specification-driven development to the team: agents start from a specification that people have reviewed. [More about this role](/experience/#tech-lead).

### RetroBoard

My own product, a board for team retrospectives, built with OpenSpec from end to end: every feature has a specification I review before the code. Agents write the code, automated checks try to break it, and an idea in the morning is often live the same day. The [architecture decisions](https://github.com/maoudia/RetroBoard/tree/main/docs/adr) are published with the code.

An agent in your browser can take part in a retro through 12 WebMCP tools. It reads the board and writes private drafts freely. It asks you before it publishes, votes or adds an action. The board is end-to-end encrypted, and the server never reads it.

### LMKit Studio

A desktop app and a command line, [written in Rust](https://github.com/maoudia/litertlm-tools), to run language models on your own machine. The model can call tools, with four levels of approval, and use local and remote MCP servers. Agents build it too, but without OpenSpec: a short plan, then tests that must catch every deliberate error in the core. [I compare the two methods](/blog/agents-with-and-without-openspec/). The parsers that read outside data are fuzzed every night.

### This website

Every page has a Markdown version, [llms.txt](https://www.maoudia.com/llms.txt) lists them, and a browser agent gets its own tools. There is also an MCP server and a skill: [connect your agent](/connect/).

### La Brigade du Code

[A free course in seven labs](https://maoudia.github.io/la-brigade-du-code/) on development environments, including one on MCP and coding agents.

## When I advise against an agent

Some problems need ten lines of code and no model. Others have no way to check the answer, and an agent would only be wrong faster. I will tell you when yours is one of them.

If you have a system you would like agents to use, or a team that wants to start, [see how I work](/work-with-me/).
