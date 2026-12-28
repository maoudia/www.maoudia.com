---
status: accepted
date: 2026-12-25
decision-makers: Moncef AOUDIA
---

# An MCP server without a session, and Markdown at the address of a page

## Context and Problem Statement

An agent should read the site and use its tools as easily as a person reads a page. The first version was an MCP server in one file, which a visitor had to download and run. How does an agent reach the site?

## Considered Options

- MCP over HTTP without a session, and Markdown by content negotiation
- An MCP server in one file, that each visitor downloads and runs

## Decision Outcome

Chosen option: "MCP over HTTP without a session, and Markdown by content negotiation", because a client then only needs an address, with nothing to download or to trust on its machine. Without a session the server keeps nothing: no account, no cookie, no storage, and little work for each request.

The Markdown of a page has the same address as the page: a request that prefers `text/markdown` receives it. A browser never asks for it.

### Consequences

- Good, because any client can connect, and any site may call the server: it is public and only reads.
- Good, because the older versions of the protocol, which start with a handshake, get an answer too.
- Bad, because `/mcp` and WebMCP, the tools inside the page, are two lists to keep in step.
- Bad, because the server can never start a conversation or remember the previous request.

## More Information

- `shared/application/mcp.ts` for the tools, `worker/mcp.ts` and `worker/markdown.ts` for HTTP, `app/assistant/agent-tools.ts` for WebMCP.
- The address of the Markdown version comes from `rawOf` in `shared/kernel/site.ts`.
