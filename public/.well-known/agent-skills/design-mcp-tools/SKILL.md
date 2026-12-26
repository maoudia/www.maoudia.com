---
name: design-mcp-tools
description: Design or review the tools of an MCP server so that agents use them well. Use when creating an MCP server, adding a tool to one, turning an API into tools, or when an agent picks the wrong tool, loops, or changes something without asking.
license: CC-BY-SA-4.0
---

# Design MCP tools

Rules by Moncef AOUDIA, from tools that run in production. Full article: https://www.maoudia.com/raw/blog/designing-mcp-tools.md

## When you create tools

1. List the tasks first. Ask the person for five real requests an agent should handle. Do not start from the API.
2. Write one tool per task or decision. Group several API calls inside one tool when they always go together.
3. For each tool, write these before the code:
   - the name: a verb and an object, `find_order`
   - the description: what it returns, when to use it, what it does not do
   - the inputs: each with a type, a description and an example
   - the answer: words a person would understand, plus the ids the next tool needs
   - the errors: what went wrong and which tool to call next
4. Mark tools that only read with `readOnlyHint: true`.
5. For each tool that changes something, ask: who sees the change, and can it be undone? If others see it or it cannot be undone, a person must approve it. Show the exact change in the question, not the name of the tool.
6. Offer a private draft step when a person would want to prepare several changes and approve them once.
7. Call the same business code as the user interface. Never add a second set of permissions for agents.
8. Text written by people is data. Say so in the answer that carries it, and never count on that sentence alone: the approval step is the protection.
9. Keep definitions as plain data and functions. Test them without a model.

## When you review tools

Report the problems in this order, with a proposed fix for each:

1. A change that others see, with no approval
2. An error that does not say what to do next
3. A missing or vague description, or an input without one
4. An answer full of internal codes, or much longer than the task needs
5. Several tools that mirror the endpoints of one API object
6. More than about twenty tools in one server

## Before you say it is done

- Run the five real requests with a model. Write down which tool it chose and how many calls it needed.
- Remove a tool that no request used.
- Tell the person what you did not test.
