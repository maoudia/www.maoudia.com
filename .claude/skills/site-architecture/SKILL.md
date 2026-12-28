---
name: site-architecture
description: How the code of www.maoudia.com is organised, where a change goes and what breaks it. Use before you add a component, a scene, data, a route, a test, a script or a workflow to this site.
---

# Architecture of www.maoudia.com

A static Nuxt 4 site and one Cloudflare Worker. No database, no account, no cookie. The full picture, with where each new thing goes, is in [docs/architecture.md](../../../docs/architecture.md). Why it is so is in [docs/adr](../../../docs/adr/README.md).

## The layers

`shared/kernel` ← `shared/domain` ← `shared/content` ← `shared/application` ← `app`, `server`, `worker`. A layer imports only what is on its left. `npm run arch` checks it.

| Folder                    | Holds                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `shared/kernel`           | the address, the languages, the paths                                               |
| `shared/domain`           | rules, without a text, a page or a framework                                        |
| `shared/content`          | texts and lists, in both languages                                                  |
| `shared/application`      | what agents can call or read: MCP tools, Markdown                                   |
| `app/components`          | what a person sees; `content/` for the ones Markdown calls, `labs/` for the systems |
| `app/composables`         | state shared by components                                                          |
| `app/scenes`, `app/brand` | three.js and drawings, without a component, loaded late                             |
| `app/simulations`         | rules of the games                                                                  |
| `app/assistant`           | models, hints and WebMCP tools                                                      |
| `app/utils`               | the look, the search, small drawings                                                |
| `server`, `worker`        | thin adapters: files at build time, HTTP                                            |

## Where a change goes

- A sentence: `text.ts` when the home page or the frame needs it, otherwise `page-text.ts`, so that the home page stays light.
- A `::component` for Markdown: its file in `components/content`, and its plain version in `plainMarkdown` (`server/utils/markdown.ts`).
- A scene: `create…(canvas, …)` returns `dress`, `destroy` and its actions, or nothing without WebGL. The component then shows HTML that does the same. It comes with `import()`, never a static import.
- A rule: `shared/domain`, with its test in plain Node, in the lists of `vitest.config.ts` and `stryker.config.mjs`.
- An icon: write its full name (`i-lucide-…`) in a `.vue`, `.ts` or `.md` file. The build finds it there. A static site has no server to ask for the others.
- A big list: a JSON in `public/`, loaded by the page that shows it (`stars.json`).
- A choice that shapes the site: `npm run adr:new -- "Short title"`, in the same pull request.

## What breaks

- Two builds at the same time, or a build during a type check: they share `.nuxt`.
- Two exports with the same name in auto-imported folders: Nuxt keeps one of them.
- An import without its path and `.ts` in `shared/`: Node and the Worker do not have the auto-imports.
- A random or a date in the first render: the server and the browser must draw the same thing. Change it in `onMounted`.
- The state of a visitor (`look`, `level`, `guide-*`) lives in `useState` and `localStorage`. Read it after the page is alive.
- A Worker request has 10 ms of CPU. Heavy work goes in the build or in the browser.
- A heading that both languages link to needs its own address: `## Titre {#name}`.

## Prove it

The checks, their floors and when they run are in [docs/quality.md](../../../docs/quality.md). The browser tests say nothing about how a scene looks: look at it yourself.
