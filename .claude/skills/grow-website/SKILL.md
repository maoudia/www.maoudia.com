---
name: grow-website
description: Decisions and recipes behind www.maoudia.com. Use before you add or change an article, a role, a page, a text, a 3D scene, a game, a style, an agent tool or a workflow of this site.
---

# Grow www.maoudia.com

## What the site is for

It has to make a company want to work with Moncef AOUDIA in 2027. The visitor is a manager, a recruiter, a tech lead, or an agent sent by one of them.

1. **The client need comes first, the value second, the technology last.** A section that only names tools does not ship. Say what changes for the client, then how.
2. **Human qualities lead**: taking decisions, keeping distributed and sensitive systems up, pragmatic architecture, DevOps from end to end, leading people. Process, agility and security count as much as code.
3. **Three ways to work live side by side**: craft, « Savoir-faire » in French (no AI, never « by hand »), boosted (a person with AI), fusion (a software factory with people in charge). Never present full automation as the goal for everyone. The need decides. The rule is in `shared/utils/method.ts`: change it there and nowhere else.
4. **Every claim has evidence** a reader can open. No invented figure, client, quote or event. A game or an example made up for the page says so. A word in fashion (software factory, app builder, SDD, AI-DLC, context engineering) needs a line that says where it was done, or that it was not.
5. **It is not a CV site, but a recruiter has thirty seconds.** `RecruiterBrief` gives the essential right under the first screen, nothing to open. No activity count there (pull requests, tests, commits): say what changed for the company. The roles exist, on one page.
6. **Modest, no dream for sale.** No count of tests, commits or pull requests, no "one person does it all", no verdict on how teams must work. `TeamShapes` takes teams people already know and shows what may change in each way of working: no source, no silver bullet, it depends on the company, the project and the people.
7. **Never one vendor only.** Agents, clients and commands come as a list, the generic one first (`shared/utils/clients.ts`).

## Voice

- English and French, always both. Write each one naturally, do not translate word for word.
- Plain words, short sentences, no hype, no em dash. Explain a term the first time.
- **Roles never use the first person**: "Design of the API", "Conception de l'API", not "I designed", "J'ai conçu". This covers `content/journey/` and the strengths. Elsewhere "I" is fine in small doses.
- Moncef is independent since January 2024 with their company MAIDAF, on mission for ADEO: say it. The email mf.aoudia@gmail.com is public by their decision (`site.email`). Say « Blockchain », never « crypto ».
- Do not name client teams or internal products. The employer can be named when its role page already does.
- RetroBoard has a noncommercial license: say "readable code", not "open source". RetroBoard and LMKit Studio are written 100% by agents, no commit is human. RetroBoard is an experiment in full automation: a person holds the need, the architecture and the rules, and a green change ships by itself. Do not write that a person approves each of its releases.

## Look

- Two colors with a meaning: **blue is the agent, orange is the person**. Two typefaces with the same meaning: Hubot Sans and Mona Sans. Never use them the other way round.
- The three levels are one disc (person), a disc and a rounded square (agent), or half of each: `LevelMark.vue`, `useLevel()`.
- Never an emoji, anywhere: `i-lucide-*` icons, or the real logo of a product. `curl -sf <svg> | node scripts/logo.mjs <name>` adds a logo, `shared/utils/logos.ts` links it to a name. The radar, the mind and the Mermaid diagrams then show it by themselves.
- The visitor chooses material, hour, color, depth and motion (`app/utils/look.ts`). Everything new must follow: use `.pane`, `.well`, `.r-pane`, `--agent`, `--person`, and the `--ui-*` colors. No fixed color except in a 3D scene.
- The three materials must be told apart at a glance: glass is a drop of color behind a frosted plate, soft is one surface shaped by light, matte is ink on paper with a flat shadow. A new knob, slider or button gets its version for each in `main.css`.
- Icons have no plate of glass over them.
- One shape everywhere, not a visitor choice: controls are capsules (`rounded-full`), panels take `--r`, what sits inside a panel takes `--r-in`. Never a square corner.
- The portrait photo stays flat and whole: it slides as a layer, never in relief, never turned. In Fusion the line starts in the middle of the nose, and a person can move it.
- The name is written Moncef AOUDIA, never Moncef alone. The title is `role` in `text.ts`: « Tech Lead boosté à l'IA ». Bigger titles were rejected.
- `brings` in `content/journey` holds the strengths, each with its part of the brain (value, people, agile first) and one sentence of proof taken from the role. No proof, no strength.
- The first screen is light and generous. No dark "AI" gradient, no wall of cards, no icon on every line.
- 3D (`createRenderer`, `skyLight`, `sunDirection` in `app/utils/stage.ts`) loads after the page, stops off screen, respects `still()`, and has an equivalent in HTML when WebGL is missing.
- The portrait (`public/images/moncef.webp`) is the real profile photo, cut out. It is on the first screen, framed like the profile pictures: head and shoulders, the whole head, hair included. It works like a layered app icon (tile, plates of glass, person out of the tile, name in front) with a parallax. `Portrait.vue` adds the twin made of points: beside the person when boosted, one half in fusion. Never redraw the face. Rejected: a modelled 3D bust, a ring around the head, points over the face.
- The assistant is named **Symbiose**, in both languages (`face-shader.ts` draws it, `face.ts` moves it). It is a glossy ball, half orange (the person), half blue (the agent), with a dark visor, eyes of light and two hands. Simple shape, expressive eyes, clear states. Rejected: a drawn head, a clay bust, a human face in 3D. It is on `/brand/` with its expressions, in the guide, on the message page and at the end of the road.
- Motion explains something: order, cause, or what changed. `still()` is true when the motion dial is at zero or the system asks for less motion.

## Recipes

**An article.** `content/en/blog/<slug>.md`, and its French version in `content/fr/blog/`, linked by `translation`. The code comes from a real project and has been run. Open with the problem. Then use what helps the reader:
- a `mermaid` block for a flow. It draws itself, a dot follows the arrows, a reader can pause it, and a block named after a product shows its logo
- `::code-steps` around several code blocks, each with a `[name]`, when code changes from one version to the next. Two to five versions, short, with most tokens in common
- one share image of 1200 by 630 in `public/og/<slug>.png`

**A role.** One file per language in `content/journey/`, same name in both. `summary` says the value, `brings` lists three to six strengths of at most three words (they land on the road of the game), `stack` feeds the job matcher. The brain of `/mind/` wires it by itself; a new technology gets its lobe in `shared/utils/mind.ts`.

**A page.** Markdown in `content/en` and `content/fr`, same slug when it is in the menu. Six items at most in the menu: five pages, then « For you », sorted by who is reading (hiring, a project, a developer), in `explore.groups`. On a phone and a tablet the bar at the bottom (`PageDock.vue`) holds four pages and « Explorer », no hamburger. The footer has icons only: networks, RSS, llms.txt, license. A page worth a visit goes in the menu or on the home page (`ExploreRooms`), never only in the footer. A new `::component` also needs its plain version in `plainMarkdown` (`server/utils/pages.ts`): agents read that one, and `npm test` fails when the syntax leaks.

**A text of the interface.** `shared/utils/text.ts`, both languages. Types fail when one is missing.

**The radar.** One line in `shared/utils/radar.ts` is one icon. The placements speak for Moncef: ask before you move one.

**The mind.** `/mind/` is built from the roles only: no neuron without a role behind it. `recall` compares words and says what is missing. `explore_mind` does the same for an agent, in front of the person.

**The cycle.** `ValueCycle` carries the human qualities (`strengths` in `text.ts`): one step, one quality, what agents take on, what the company gains, one proof to open.

**A company logo.** 160 by 160 webp in `public/images/companies/`, then its name in `app/utils/companies.ts`.

**A game.** `CareerGames.vue` has the systems (prices, payments, a network, orders), the road and the factory, which comes last. A quiz was rejected. A game is about choices, not names of tools, and its rules work without WebGL. The four systems are concrete: green and red for profit, a payment step by step, a signed transaction with fake addresses, an order from the web to the till.

**The guide.** It always answers (`GuidePanel.vue`): from the public facts of `shared/utils/knowledge.ts` and the pages, put into words by the model of the browser when there is one (`local-model.ts`). A new role, product or service gets its fact there, in both languages, and a question in `scripts/guide.test.mjs`. The download starts only on a click. No model on a server without asking Moncef.

**A banner or a brand asset.** `/brand/` shares them (`shared/utils/brand.ts`). `node scripts/banners.mjs <folder>` draws the banners of the social networks from `brand/banner.html`.

## Agents

- MCP server: tools and prompts in `shared/utils/mcp.ts`, transport in `worker/mcp.ts`. Card at `/mcp/server-card`, catalog at `/.well-known/ai-catalog.json`. The version is in one place, `serverInfo`: raise it when a tool changes.
- WebMCP: `app/utils/agent-tools.ts`. The Agent view shows the same list. Keep both servers in step, with `llms.txt`, the Connect page and the counts in the tests.
- Rules for a tool: one tool per task, a description that says what comes back and when to use it, every input described, errors that name the next step, `readOnlyHint` always set. `npm test` runs our own checker on our own tools.
- An agent never sends a message, books or pays. `prepare_intro` opens a draft, a person sends it. The draft stays behind the `#` of the address.
- The server is stateless: no account, no cookie, no storage. The Workers free plan gives 10 ms of CPU per request. Ask Moncef before adding a model, a database or anything that can cost money or invent an answer in their name.

## Checks

```bash
npm run build
npm test             # pages, links, images, 360 kB for the first load, agents, matcher
npm run typecheck && npm run knip
npm run e2e          # axe in 3 materials, day and night, phone and desktop, the games
```

Look at the result too: 390, 1024 and 1440 pixels wide, day and night, glass and matte. Lighthouse must stay above the budget of `scripts/lighthouse.mjs`.

## Shipping

- A branch, Conventional Commits, a pull request. `Preview` writes its address in a comment. Moncef merges.
- Production needs the variable `CLOUDFLARE_DEPLOY`. Do not set it, and do not log in to Cloudflare from a machine: the workflows do the work.
- Do not dismiss a security alert to get a green check. Fix it, or explain and ask.

When Moncef makes a new decision about the site, add it here in the same pull request.

## Library

- A book is one line in `shared/utils/books.ts`, then `node scripts/covers.mjs | sh` for its real cover in `public/images/books` (look at it: a title page or a tiny image has to be replaced). Moncef wants real covers, never a drawn one. The 3D views, `/library/`, the About page and the Markdown for agents all read it. Only add books Moncef names.
