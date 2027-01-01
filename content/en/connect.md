---
title: "Connect your agent"
description: "This site is made for people and for agents. Add its MCP server, take a skill home, or let a browser agent use the page."
translation: "/fr/connect/"
---

## Add the MCP server

Your agent can compare a job with my career, search this site and read any page. The server only reads, asks for no account and keeps nothing.

::connect-agent
::

| Tool | What it does |
|---|---|
| `match_role` | Compares a job description with my roles, and says what is missing |
| `get_profile` | Returns my roles with dates and stack |
| `search_site` | Finds pages and the lines that match |
| `read_page` | Returns a page as Markdown |
| `compose_page` | Makes a page for a job or a need, and returns its link |
| `assess_need` | Four questions about a task, then how much AI it needs |
| `prepare_intro` | Drafts a first message. You read it and send it yourself |

Two ready-made requests come with it: `check_fit` for a job, and `choose_way_of_working` for a task.

It speaks the 2026 version of the protocol, where each request stands alone, and the earlier versions that start with a handshake.

## Hire with an agent

Your agent does the first reading, and you keep the decisions. It starts from the job, shows what is missing too, and hands you a page made for that job.

```mermaid
sequenceDiagram
  participant V as Visitor
  participant A as Agent
  participant M as MCP server
  V->>A: The job
  A->>M: match_role
  M-->>A: What fits, what is missing
  A->>M: get_profile
  M-->>A: Roles and dates
  A->>M: compose_page
  M-->>A: The link of a page for this job
  A-->>V: Its opinion and the link
  V->>A: Prepare a message
  A->>M: prepare_intro
  M-->>V: A draft, for you to send
```

Once the server is added, paste this with your job description:

```text
Here is a job description. Compare it with the career of Moncef AOUDIA with match_role, then get_profile.
Tell me what fits, what is missing, and what to ask in an interview.
Then make a page for this job with compose_page, and give me the link.
```

- **Gaps are always said.** A technology this site does not show is named.
- **Nothing is guessed.** Rates, availability and remote work are not on this site: the agent says so, and prepares the question.
- **Nothing leaves without you.** The agent prepares the message, you send it.

Without an agent, [paste the job yourself](/#match) or [compose the page](/made-to-measure/).

## Take the skill home

`design-mcp-tools` gives your agent my rules for MCP tools. It loads them when it creates or reviews one. Most agents read skills from a shared folder:

```bash
mkdir -p ~/.agents/skills/design-mcp-tools
curl -o ~/.agents/skills/design-mcp-tools/SKILL.md \
  https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md
```

Claude Code reads `~/.claude/skills` instead: use that folder in both lines.

Then ask: "Review the tools of this MCP server."

You can [read the skill](https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md) first. Agents that support skill discovery find it in the [index](https://www.maoudia.com/.well-known/agent-skills/index.json).

## Browser agents

In a browser with WebMCP, an agent gets these tools on every page:

| Tool | What it does |
|---|---|
| `search_site` | Finds pages and the lines that match |
| `read_page` | Returns a page as Markdown |
| `open_page` | Shows a page to the person |
| `match_role` | Compares a job description with my roles |
| `explore_mind` | Lights up the skills that answer a need |
| `compose_page` | Composes a page for a need. The agent can pick the blocks |
| `assess_need` | Says how much AI a task needs, and shows it on the page |
| `prepare_intro` | Opens a draft message in front of you. It sends nothing |
| `set_look` | Changes the material, the light and the motion of the site |
| `review_mcp_tools` | Checks the definitions of MCP tools |
| `get_contact` | Gives the link to write to me |

You see a message each time an agent uses one. Choose Agent at the top of any page to try them yourself.

## No agent support needed

- [llms.txt](https://www.maoudia.com/llms.txt) lists every page with a short description.
- Every page answers in Markdown when the request says `Accept: text/markdown`. The same text has [its own address](https://www.maoudia.com/raw/connect.md).
- [ai-catalog.json](https://www.maoudia.com/.well-known/ai-catalog.json) and the [server card](https://www.maoudia.com/mcp/server-card) let an agent find the MCP server by itself.
- [resume.json](https://www.maoudia.com/resume.json) holds my career in the JSON Resume format.
- [index.json](https://www.maoudia.com/index.json) holds the text of the whole site.

## The same for your product

An MCP server, a skill and pages agents can read fit into a product that already exists. [See how I can help](/work-with-me/).
