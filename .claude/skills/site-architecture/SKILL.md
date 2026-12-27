---
name: site-architecture
description: How the code of www.maoudia.com is organised, where a change goes and what breaks it. Use before you add a component, a scene, data, a route, a test, a script or a workflow to this site.
---

# Architecture of www.maoudia.com

A static Nuxt 4 site and one Cloudflare Worker. No database, no account, no cookie.

| Folder            | Holds                                                                       |
| ----------------- | --------------------------------------------------------------------------- |
| `content/{en,fr}` | pages, articles and roles, in Markdown                                      |
| `shared/utils`    | data and texts in both languages, used by pages, agents, Worker and tests   |
| `app/components`  | components; `content/` for the ones Markdown calls, `labs/` for the systems |
| `app/utils`       | the look, the 3D scenes and the engines, without Vue                        |
| `server`          | Markdown, feeds and JSON, written once at build time                        |
| `worker`          | MCP over HTTP, content negotiation                                          |
| `scripts`         | checks, tests, and what makes a data file                                   |

## Where a change goes

- A sentence: `text.ts` when the home page or the frame needs it, otherwise `page-text.ts`, so that the home page stays light.
- A `::component` for Markdown: its file in `components/content`, and its plain version in `plainMarkdown` (`server/utils/pages.ts`).
- A scene: `create…(canvas, …)` returns `dress`, `destroy` and its actions, or nothing without WebGL. The component then shows HTML that does the same. Import three.js only from there: Nuxt puts it in its own file.
- An icon: write its full name (`i-lucide-…`) in a `.vue`, `.ts` or `.md` file. The build finds it there. A static site has no server to ask for the others.
- A big list: a JSON in `public/`, loaded by the page that shows it (`stars.json`).

## What breaks

- Two builds at the same time, or a build during a type check: they share `.nuxt`.
- A random or a date in the first render: the server and the browser must draw the same thing. Change it in `onMounted`.
- The state of a visitor (`look`, `level`, `guide-*`) lives in `useState` and `localStorage`. Read it after the page is alive.
- A Worker request has 10 ms of CPU. Heavy work goes in the build or in the browser.
- A heading that both languages link to needs its own address: `## Titre {#name}`.

## Prove it

`npm run build && npm test && npm run typecheck && npm run knip`, then `npm run e2e`. The browser tests have no WebGL: they prove that everything works without it. Look at the scenes yourself.
