---
name: site-agents
description: The agent side of www.maoudia.com: the MCP server, WebMCP, Markdown and llms.txt for agents, the assistant Symbiose and the models it can use. Use before you add or change a tool, a fact of the assistant or anything an agent reads.
---

# Agents on www.maoudia.com

- MCP server: tools and prompts in `shared/application/mcp/`, transport in `worker/mcp.ts`. Card at `/mcp/server-card`, catalog at `/.well-known/ai-catalog.json`. The version is in one place, `serverInfo`: raise it when a tool changes.
- WebMCP: `app/assistant/agent-tools.ts`. The Agent view shows the same list. Keep both servers in step, with `llms.txt`, the Connect page and the counts in the tests.
- Rules for a tool: one tool per task, a description that says what comes back and when to use it, every input described, errors that name the next step, `readOnlyHint` always set. `npm test` runs our own checker on our own tools.
- An agent never sends a message, books or pays. `prepare_intro` opens a draft, a person sends it. The draft stays behind the `#` of the address.
- The server is stateless: no account, no cookie, no storage. The Workers free plan gives 10 ms of CPU per request. Ask Moncef before adding a model, a database or anything that can cost money or invent an answer in their name.

- A recruiting agent is the main guest: `match_role`, `get_profile`, `compose_page`, `prepare_intro`, in that order, in the instructions, the prompt `check_fit`, `llms.txt`, the Connect page and the visit of the home page (`AgentTour.vue`). Gaps are always said. What the site does not tell (rates, availability, remote work) is named as such.

## Symbiose

It always answers (`GuidePanel.vue`): from the public facts of `shared/content/knowledge.ts` and the pages, put into words by the model of the browser when there is one (`local-model.ts`). A new role, product or service gets its fact there, in both languages, and a question in `scripts/guide.test.mjs`. The download starts only on a click. A visitor can also connect their own model (« Mon cerveau », `own-model.ts`: LM Studio, Ollama, oMLX, OpenRouter, any OpenAI-like address): the key stays in the tab. No model on a server without asking Moncef.

- It only knows what is public: `knowledge.ts` and the pages. A leak there is worse than a leak in a page, because it answers any question. Read every fact with the rule on client work of `site-writing`.
- A model puts facts into words. When it is missing, slow or strange, the facts are shown as they are.
- It stays out of the way: it can be dragged, hidden, sent to sleep and called back. Escape and a click outside close its panel.

## Made to measure

`/made-to-measure/` composes a page for a need (`composer.ts`, `useComposer.ts`, ADR 0016). A model, the rules or `compose_page` pick blocks. **None of them writes a word of the page.** Its link carries the need and the names of the blocks (`shared/domain/blocks.ts`, `madePath`): the page, `compose_page` of both servers and the worker share them. A new block needs its name there, its type in `Block`, its check in `cleanBlock`, its line in `composerRules`, its drawing in `made/Block.vue`. Try a change of the prompt on a small model (2B) and a large one: a small one copies its example, so it gets the draft of the rules. A client role only shows what its public page says.
