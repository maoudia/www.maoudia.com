<p align="center"><a href="https://www.maoudia.com"><picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hero-dark.svg">
  <img src=".github/readme/hero-light.svg" width="100%" alt="Moncef AOUDIA. People imagine. Agents speed up.">
</picture></a></p>

<p align="center">
  <a href="https://www.maoudia.com"><img alt="site: maoudia.com" src="https://img.shields.io/badge/site-maoudia.com-ff6900?style=for-the-badge&labelColor=020618"></a>
  <a href="https://www.maoudia.com/fr/"><img alt="speaks: English + français" src="https://img.shields.io/badge/speaks-English%20%2B%20fran%C3%A7ais-ff6900?style=for-the-badge&labelColor=020618"></a>
  <a href="tests/accessibility.spec.ts"><img alt="access: tested with axe" src="https://img.shields.io/badge/access-tested%20with%20axe-ff6900?style=for-the-badge&labelColor=020618"></a>
  <a href="public/sw.js"><img alt="offline: works too" src="https://img.shields.io/badge/offline-works%20too-ff6900?style=for-the-badge&labelColor=020618&logo=pwa&logoColor=white"></a>
</p>
<p align="center">
  <a href="worker/mcp.ts"><img alt="server: MCP" src="https://img.shields.io/badge/server-MCP-2b7fff?style=for-the-badge&labelColor=020618&logo=modelcontextprotocol&logoColor=white"></a>
  <a href="app/assistant/agent-tools.ts"><img alt="browser tools: WebMCP" src="https://img.shields.io/badge/browser%20tools-WebMCP-2b7fff?style=for-the-badge&labelColor=020618"></a>
  <a href="worker/markdown.ts"><img alt="every page: in Markdown" src="https://img.shields.io/badge/every%20page-in%20Markdown-2b7fff?style=for-the-badge&labelColor=020618&logo=markdown&logoColor=white"></a>
  <a href="https://www.maoudia.com/llms.txt"><img alt="map: llms.txt" src="https://img.shields.io/badge/map-llms.txt-2b7fff?style=for-the-badge&labelColor=020618"></a>
</p>
<p align="center">
  <a href="https://github.com/maoudia/www.maoudia.com/actions/workflows/checks.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/maoudia/www.maoudia.com/checks.yml?label=checks&style=for-the-badge&labelColor=020618"></a>
  <a href="https://maoudia.github.io/www.maoudia.com/"><img alt="Allure report" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmaoudia.github.io%2Fwww.maoudia.com%2Fsummary.json&query=%24.status&label=allure%20report&style=for-the-badge&labelColor=020618&color=8a4fff&logo=qameta&logoColor=white"></a>
  <a href="https://github.com/maoudia/www.maoudia.com/actions/workflows/security.yml"><img alt="Security" src="https://img.shields.io/github/actions/workflow/status/maoudia/www.maoudia.com/security.yml?label=security&style=for-the-badge&labelColor=020618"></a>
  <a href="https://github.com/maoudia/www.maoudia.com/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/maoudia/www.maoudia.com?style=for-the-badge&labelColor=020618&color=314158"></a>
  <a href="LICENCE"><img alt="Licence" src="https://img.shields.io/github/license/maoudia/www.maoudia.com?style=for-the-badge&labelColor=020618&color=314158"></a>
</p>

The source of [www.maoudia.com](https://www.maoudia.com), the website of Moncef AOUDIA, tech lead in Lille, France. It has two kinds of readers, and two colours to tell them apart: **orange for people, blue for agents**. Both read the same facts, each in the form that suits them.

|             | A person                                         | An agent                                                              |
| ----------- | ------------------------------------------------ | --------------------------------------------------------------------- |
| **Reads**   | Pages, drawings, 3D scenes, in English or French | The same page in Markdown, `/llms.txt`, `/resume.json`, `/index.json` |
| **Asks**    | [Symbiose](#meet-symbiose), or the search        | The MCP server at `/mcp`                                              |
| **Acts**    | Games, forms, settings                           | WebMCP tools, in the browser                                          |
| **Decides** | Yes                                              | No, a person does                                                     |

## One site, three materials

Glass, soft or matte, at any hour of the day. The visitor chooses, and everything follows: the panels, the code, the diagrams, the 3D.

<table>
  <tr>
    <td width="33%"><img src=".github/readme/glass.jpg" alt="The home page in glass, in the evening"></td>
    <td width="33%"><img src=".github/readme/soft.jpg" alt="The home page in soft relief, in the morning"></td>
    <td width="33%"><img src=".github/readme/matte.jpg" alt="The home page in matte, in the afternoon"></td>
  </tr>
  <tr>
    <td align="center"><b>Glass</b><br>A drop of colour behind a frosted plate</td>
    <td align="center"><b>Soft</b><br>One material, moulded by light and shadow</td>
    <td align="center"><b>Matte</b><br>Paper and ink, a line and a flat shadow</td>
  </tr>
</table>

## Meet Symbiose

The guide of the site. Half orange, half blue, because it belongs to both worlds. It shows the way and answers questions about the site. It can also talk through a model that runs on your own machine.

<table>
  <tr>
    <td align="center" width="16%"><img src="public/images/brand/assistant/wink.webp" width="96" alt=""><br><b>Hello</b></td>
    <td align="center" width="16%"><img src="public/images/brand/assistant/calm.webp" width="96" alt=""><br><b>At rest</b></td>
    <td align="center" width="16%"><img src="public/images/brand/assistant/think.webp" width="96" alt=""><br><b>Thinking</b></td>
    <td align="center" width="16%"><img src="public/images/brand/assistant/talk.webp" width="96" alt=""><br><b>Speaking</b></td>
    <td align="center" width="16%"><img src="public/images/brand/assistant/laugh.webp" width="96" alt=""><br><b>Happy</b></td>
    <td align="center" width="16%"><img src="public/images/brand/assistant/sleep.webp" width="96" alt=""><br><b>Asleep</b></td>
  </tr>
</table>

## Connect your agent

<a href="https://insiders.vscode.dev/redirect/mcp/install?name=moncef&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A//www.maoudia.com/mcp%22%7D"><img alt="Add to VS Code" src="https://img.shields.io/badge/Add_to_VS_Code-2b7fff?style=for-the-badge&logo=modelcontextprotocol&logoColor=white"></a>

```bash
claude mcp add --transport http moncef https://www.maoudia.com/mcp
```

The other clients are on [the Connect page](https://www.maoudia.com/connect/). Then ask: _"Does Moncef's experience match this job?"_

Or read any page as an agent does:

```bash
curl -H "Accept: text/markdown" https://www.maoudia.com/software-factory/
```

## How it works

```mermaid
flowchart LR
  md[Markdown and data] --> build[Nuxt build]
  build --> pages[Static pages]
  build --> facts[Markdown, JSON, feeds]
  pages --> worker{{Cloudflare Worker}}
  facts --> worker
  worker --> person([A person])
  worker --> agent([An agent])
  classDef orange fill:#ff6900,stroke:#ff6900,color:#1a0a00
  classDef blue fill:#2b7fff,stroke:#2b7fff,color:#000a1f
  class person orange
  class agent blue
```

One source, no database, no server to look after. The pages are files. The small Worker in front of them chooses the format and answers MCP.

<p align="center">
  <a href="https://nuxt.com"><img alt="Nuxt" src="https://img.shields.io/badge/Nuxt-020618?style=flat-square&logo=nuxt&logoColor=00DC82"></a>
  <a href="https://ui.nuxt.com"><img alt="Nuxt UI" src="https://img.shields.io/badge/Nuxt%20UI-020618?style=flat-square&logo=nuxt&logoColor=00DC82"></a>
  <a href="https://vuejs.org"><img alt="Vue" src="https://img.shields.io/badge/Vue-020618?style=flat-square&logo=vuedotjs&logoColor=4FC08D"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-020618?style=flat-square&logo=typescript&logoColor=3178C6"></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-020618?style=flat-square&logo=tailwindcss&logoColor=06B6D4"></a>
  <a href="https://threejs.org"><img alt="three.js" src="https://img.shields.io/badge/three.js-020618?style=flat-square&logo=threedotjs&logoColor=white"></a>
  <a href="https://mermaid.js.org"><img alt="Mermaid" src="https://img.shields.io/badge/Mermaid-020618?style=flat-square&logo=mermaid&logoColor=FF3670"></a>
  <a href="https://developers.cloudflare.com/workers/"><img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare%20Workers-020618?style=flat-square&logo=cloudflareworkers&logoColor=F38020"></a>
  <a href="https://playwright.dev"><img alt="Playwright" src="https://img.shields.io/badge/Playwright-020618?style=flat-square"></a>
</p>

## Run it

You need Node.js 24 or later.

```bash
npm install
npm run dev              # the site, while you edit
```

```bash
npm run build            # writes .output/public
npm run preview          # the built site with its Worker, on port 8788
npm test                 # links, titles, images, size, MCP server, and the rules
npm run coverage         # the rules again, with the lines they reach
npm run mutation         # breaks each rule on purpose: a test must notice
npm run e2e -- --project=desktop
```

| Folder               | What lives there                                |
| -------------------- | ----------------------------------------------- |
| `content/`           | Articles, pages and roles, in `en` and `fr`     |
| `app/`               | Components, scenes and the look                 |
| `shared/`            | The facts and texts that pages and agents share |
| `worker/`            | The MCP server and the Markdown answers         |
| `scripts/`, `tests/` | The checks, from links to browsers              |

## How it is tested

| Question                                                                  | Tool                                      | Floor                      |
| ------------------------------------------------------------------------- | ----------------------------------------- | -------------------------- |
| Do the rules hold? Matcher, mind, guide, MCP server, ZIP and icon writers | Vitest, with random cases from fast-check | 100 % of the lines         |
| Would the tests see a mistake?                                            | Stryker breaks the rules one by one       | 95 % noticed               |
| Does each page open, in both languages, on a desktop and a phone?         | Playwright, every page of the sitemap     | no error, nothing too wide |
| Can everyone use it?                                                      | axe, three materials, by day and by night | no violation               |
| Is it fast?                                                               | Size of the first page, Lighthouse        | 360 kB                     |

Firefox and WebKit run every night. The reports of each run are in its artifacts, and the numbers in its summary.

## Go further

<details>
<summary><b>Write an article</b></summary>

Add `content/en/blog/<slug>.md` and, if you want, its translation in `content/fr/blog`:

```yaml
---
title: 'The title'
description: 'One sentence for the card, search engines and agents.'
date: '2026-12-25'
updated: '2026-12-25'
tags: ['Java', 'MCP']
cover: gate
translation: '/fr/blog/le-slug-francais/'
---
```

- `cover` is one of `tree`, `swap`, `queue`, `error`, `enrich`, `gate`, `readers`, `pipeline` or `paths`, drawn in `app/components/ArticleCover.vue`.
- A code block marked `mermaid` becomes a diagram in the colours of the site, with a dot that follows the arrows. Agents receive its source.
- A tree of files in a `text` block becomes folders with icons.
- `::code-steps` around several code blocks, each with a `[name]`, shows how the code moves from one version to the next.
- The image for social networks is `public/og/<slug>.png`, 1200 by 630. `npm test` says when it is missing.

</details>

<details>
<summary><b>Add a role</b></summary>

One file per role in `content/journey/en` and `content/journey/fr`, with the same name in both. The number at the start of the name gives the order.

The games, the timeline, `/resume.json` and the MCP server all read these files. `world` chooses what stands beside the road: `fiber`, `chain`, `store`, `team` or `board`. The items of `brings` land on the road: what the role taught, in the words of a client, not names of tools.

</details>

<details>
<summary><b>Change the look</b></summary>

- `app/utils/look.ts` turns the dials into CSS variables: sky, direction of the light, depth, corners, motion.
- `app/assets/main.css` has the three materials: `.pane` for a surface, `.well` for a hollow.
- Blue and Hubot Sans are the agent, orange and Mona Sans are the person.
- The texts of the interface are in `shared/content/text.ts`.
- [The brand page](https://www.maoudia.com/brand/) has the colours, the letters, and a studio where you compose banners, icons and wallpapers: themes, photos, texts, layers.

</details>

<details>
<summary><b>What agents get</b></summary>

- `/mcp`: an MCP server over HTTP (`worker/mcp.ts`, tools in `shared/application/mcp/`).
- Every page answers in Markdown when the request says `Accept: text/markdown` (`worker/markdown.ts`).
- `/mcp/server-card` and `/.well-known/ai-catalog.json` let agents find that server.
- `/llms.txt`, `/index.json`, `/resume.json` and `/.well-known/agent-skills/`.
- `app/assistant/agent-tools.ts` defines the [WebMCP](https://webmachinelearning.github.io/webmcp/) tools.

</details>

<details>
<summary><b>Search</b></summary>

The search asks the Algolia index of the site, with its public search key (`shared/kernel/site.ts`), and adds what the page index (`/index.json`) finds. If Algolia does not answer, the page index does the work alone. `/algolia.json` holds the records, in the format of the former Hugo site.

</details>

<details>
<summary><b>From an idea to the live site</b></summary>

```mermaid
flowchart LR
  issue[Issue] --> spec[Specification]
  spec --> pr[Pull request]
  pr --> review[Review by an agent]
  review --> checks[Checks]
  checks --> merge([A person merges])
  merge --> release[Release]
  merge --> live[Live site]
  classDef orange fill:#ff6900,stroke:#ff6900,color:#1a0a00
  classDef blue fill:#2b7fff,stroke:#2b7fff,color:#000a1f
  class merge orange
  class spec,pr,review blue
```

- **Specification**: what the site does is in `openspec/specs`, what will change in `openspec/changes`. A pull request that changes a behaviour names its change.
- **Agents**: the labels `agent:spec` and `agent:claude` give an issue to an agent. They sleep until the owner adds their secret. A person can do each step too.
- **Checks**: lint, layers, duplicates, types, tests, mutations, browsers, Lighthouse, security. `npm run verify` runs the ones that need no browser.
- **Preview**: each pull request gets its own address, in a comment.
- **Release**: the version and the changelog come from the titles of the commits. A person merges the release.
- **Live site**: when `Checks` is green on `main`, `Deploy` takes the signed pages of `Checks`, tests them at a hidden address, puts them live, tests again, and puts the previous version back if a test fails. It stays off until the owner turns it on.

The runbooks: [deploy](docs/runbooks/deploy.md), [release](docs/runbooks/release.md), [incident](docs/runbooks/incident.md), [maintenance](docs/runbooks/maintenance.md), [settings of the repository](docs/runbooks/repo-settings.md).

</details>

Every decision behind this site, from its voice to its checks, is in [the skills of the project](.claude/skills). Start with [grow-website](.claude/skills/grow-website/SKILL.md). Agents load them before they change something. People can read it too.

[Contribute](CONTRIBUTING.adoc) · [Code of conduct](CODE_OF_CONDUCT.adoc) · [MIT licence](LICENCE) · [Write to Moncef](https://www.maoudia.com/hello/)

<p align="center"><a href="https://www.maoudia.com"><picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/end-dark.svg">
  <img src=".github/readme/end-light.svg" width="100%" alt="Symbiose is asleep. Come back soon.">
</picture></a></p>
