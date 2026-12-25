---
title: "Connect your agent"
description: "This site is made for people and for agents. Add its MCP server, take a skill home, or let a browser agent use the page."
translation: "/fr/connect/"
---

## Add the MCP server

Your agent can search this site and read any page. The server is [one file](https://www.maoudia.com/mcp.mjs) of about a hundred lines, with no dependency. It only reads this site. Open it before you run it, as you should with any server.

You need Node 18 or later. With Claude Code:

```bash
curl -O https://www.maoudia.com/mcp.mjs
claude mcp add moncef -- node "$PWD/mcp.mjs"
```

With another MCP client, add this to its settings, with the full path of the file:

```json
{
  "mcpServers": {
    "moncef": { "command": "node", "args": ["/full/path/to/mcp.mjs"] }
  }
}
```

Then ask: "What does Moncef recommend for errors in MCP tools?"

It speaks the 2026 version of the protocol, where each request stands alone, and the earlier versions that start with a handshake.

## Take the skill home

`design-mcp-tools` gives your agent my rules for MCP tools. It loads them when it creates or reviews one. With Claude Code:

```bash
mkdir -p ~/.claude/skills/design-mcp-tools
curl -o ~/.claude/skills/design-mcp-tools/SKILL.md \
  https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md
```

Then ask: "Review the tools of this MCP server."

You can [read the skill](https://www.maoudia.com/.well-known/agent-skills/design-mcp-tools/SKILL.md) first. Agents that support skill discovery find it in the [index](https://www.maoudia.com/.well-known/agent-skills/index.json).

## Browser agents

In a browser with WebMCP, an agent gets five tools on every page:

| Tool | What it does |
|---|---|
| `search_site` | Finds pages and the lines that match |
| `read_page` | Returns a page as Markdown |
| `open_page` | Shows a page to the person |
| `review_mcp_tools` | Checks the definitions of MCP tools |
| `get_contact` | Gives the link to write to me |

You see a message each time an agent uses one. Choose Agent at the top of any page to try them yourself.

## No agent support needed

- [llms.txt](https://www.maoudia.com/llms.txt) lists every page with a short description.
- Every page exists as Markdown, for example [this one](https://www.maoudia.com/raw/connect.md).
- [index.json](https://www.maoudia.com/index.json) holds the text of the whole site.

## The same for your product

An MCP server, a skill and pages agents can read fit into a product that already exists. [See how I can help](/work-with-me/).
