# Architecture

A static Nuxt site and one Cloudflare Worker, read by people and by agents. This page says how the parts fit. Why they are so is in the [decisions](adr/README.md). When the two disagree, the decision wins.

The drawings follow the [C4 model](https://c4model.com): context, containers, components. They are Mermaid flowcharts, because the C4 syntax of Mermaid is still experimental. Orange is a person, blue is an agent, as on the site.

## Context

```mermaid
flowchart TB
  person(["A person<br/>manager, recruiter, tech lead"])
  agent(["An agent<br/>sent by one of them"])
  site["www.maoudia.com<br/>what Moncef AOUDIA can bring to a company"]
  owner(["Moncef AOUDIA"])
  algolia["Algolia<br/>search index"]
  giscus["Giscus<br/>comments, on GitHub Discussions"]
  model["A language model<br/>in the browser, or the visitor's own"]
  person -->|"reads, plays, asks"| site
  agent -->|"Markdown, MCP, JSON"| site
  site -->|"the words of a search"| algolia
  site -->|"the frame of the comments"| giscus
  site -->|"public facts to put into words"| model
  person -->|"writes an email, already drafted"| owner
  owner -->|"merges"| site
  classDef orange fill:#ff6900,stroke:#ff6900,color:#1a0a00
  classDef blue fill:#2b7fff,stroke:#2b7fff,color:#000a1f
  class person,owner orange
  class agent blue
```

While the site runs, every arrow that leaves it starts in the browser of the visitor. The Worker calls nobody. The records of the search are sent to Algolia by the deployment.

## Containers

```mermaid
flowchart TB
  source["Source<br/>content/ and shared/"]
  subgraph actions["GitHub Actions"]
    build["Nuxt build<br/>app/ and server/"]
    checks["Checks<br/>tests/ and scripts/"]
  end
  subgraph cloudflare["Cloudflare, free plan"]
    worker["Worker<br/>worker/"]
    files[("Static files<br/>pages, Markdown, JSON, feeds")]
  end
  subgraph browser["Browser of the visitor"]
    page["Page<br/>Vue, then the scenes"]
    offline["Service worker<br/>public/sw.js"]
    choices[("localStorage<br/>look, voice, model")]
  end
  agent(["An agent"])
  source --> build --> checks -->|"deploy, smoke test, or roll back"| files
  worker --> files
  page --> offline
  offline -->|"pages"| worker
  offline -->|"scripts, pictures"| files
  page --> choices
  agent -->|"/mcp, or a page in Markdown"| worker
  classDef blue fill:#2b7fff,stroke:#2b7fff,color:#000a1f
  class agent blue
```

There is no database, no account and no cookie. Files that are the same for everyone skip the Worker (`run_worker_first` in `wrangler.jsonc`).

## Components of the Worker

```mermaid
flowchart LR
  request(["Request"]) --> entry["index.ts<br/>chooses who answers"]
  entry -->|"/mcp"| mcp["mcp.ts<br/>JSON-RPC over HTTP"]
  entry -->|"/mcp/server-card"| card["card.ts<br/>who this server is"]
  entry -->|"everything else"| page["markdown.ts<br/>HTML or Markdown"]
  mcp --> tools["shared/application/mcp.ts<br/>tools and prompts"]
  card --> tools
  tools --> rules["shared/domain<br/>match, method"]
  mcp -->|"/index.json"| files[("Static files")]
  page --> files
```

## Components of the page

```mermaid
flowchart TB
  pages["app/pages<br/>one file per kind of address"] --> components["app/components<br/>content/ is called from Markdown"]
  components --> composables["app/composables<br/>state shared by components"]
  components -.->|"import(), after the page"| scenes["app/scenes<br/>three.js"]
  components -.->|"import(), on /brand/"| brand["app/brand<br/>studio, icons, ZIP"]
  components --> simulations["app/simulations<br/>rules of the games"]
  composables --> assistant["app/assistant<br/>models and WebMCP tools"]
  composables --> utils["app/utils<br/>look, search, drawings"]
  composables --> shared["shared/"]
  components --> shared
```

The dotted arrows are loaded late: the home page has a budget of 360 kB.

## Components, as the code has them

The drawing above is the intention. This one is read in the code: the imports, and the names that Nuxt imports by itself. `npm run c4` draws it again, and the checks refuse a drawing that is late, so a new arrow is always seen in a review. A dotted arrow is loaded later.

<!-- c4: drawn by `npm run c4`, do not edit -->

```mermaid
flowchart TB
  app_assistant["app/assistant<br/>models and WebMCP tools"]
  app_brand["app/brand<br/>studio, icons, ZIP"]
  app_components["app/components<br/>what a person sees"]
  app_composables["app/composables<br/>state shared by components"]
  app_pages["app/pages<br/>one file per kind of address"]
  app_plugins["app/plugins<br/>what starts with the page"]
  app_scenes["app/scenes<br/>three.js"]
  app_simulations["app/simulations<br/>rules of the games"]
  app_utils["app/utils<br/>look, search, drawings"]
  shared["shared<br/>rules, texts, use cases"]
  app_assistant --> app_composables
  app_assistant --> app_utils
  app_assistant --> shared
  app_brand --> app_utils
  app_brand --> shared
  app_components --> app_assistant
  app_components --> app_brand
  app_components --> app_composables
  app_components --> app_scenes
  app_components --> app_simulations
  app_components --> app_utils
  app_components --> shared
  app_composables --> app_assistant
  app_composables --> app_scenes
  app_composables --> app_utils
  app_composables --> shared
  app_pages --> app_components
  app_pages --> app_composables
  app_pages --> app_utils
  app_pages --> shared
  app_plugins --> app_assistant
  app_plugins --> app_composables
  app_plugins --> app_utils
  app_plugins --> shared
  app_scenes --> app_utils
  app_scenes --> shared
  app_simulations --> shared
  app_utils --> shared
```

```mermaid
flowchart TB
  app["app<br/>the page"]
  server["server<br/>files written by the build"]
  shared_application["shared/application<br/>use cases"]
  shared_content["shared/content<br/>texts and lists"]
  shared_domain["shared/domain<br/>rules"]
  shared_kernel["shared/kernel<br/>address, languages, paths"]
  worker["worker<br/>HTTP"]
  app --> shared_application
  app --> shared_content
  app --> shared_domain
  app --> shared_kernel
  server --> shared_application
  server --> shared_content
  server --> shared_kernel
  shared_application --> shared_content
  shared_application --> shared_domain
  shared_application --> shared_kernel
  shared_content --> shared_kernel
  worker --> shared_application
  worker --> shared_kernel
```

<!-- /c4 -->

## Layers

`npm run arch` checks these rules, from `.dependency-cruiser.cjs`. `npm run typecheck` completes them: Nuxt imports names by itself, out of sight of the first tool, and `tsc -p shared` refuses those.

```mermaid
flowchart LR
  kernel["kernel"] --> domain["domain"] --> content["content"] --> application["application"]
  application --> app["app/"]
  application --> server["server/"]
  application --> worker["worker/"]
```

An arrow reads « is used by ». A layer may skip one: a page can use the domain.

| Folder                                                  | Holds                                             | May import                                       | Rule                            |
| ------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ | ------------------------------- |
| `shared/kernel`                                         | The address of the site, languages, paths         | nothing                                          | `kernel-is-alone`               |
| `shared/domain`                                         | Rules, without a framework, a page or a text      | `kernel`                                         | `domain-is-pure`                |
| `shared/content`                                        | Texts and lists, in both languages                | `domain`, `kernel`                               | `content-is-data`               |
| `shared/application`                                    | Use cases: the MCP tools, the Markdown for agents | all of `shared`                                  | `application-is-portable`       |
| `worker`                                                | HTTP around the use cases                         | `shared`                                         | `worker-is-thin`                |
| `server`                                                | The files written once, at build time             | `shared`, Nuxt Content, packages, Node           | `server-is-thin`                |
| `app/simulations`                                       | The rules of the games                            | `shared`                                         | `simulations-are-pure`          |
| `app/scenes`, `app/brand`, `app/assistant`, `app/utils` | Engines, without a component                      | anything but `components`, `pages` and `layouts` | `engines-do-not-know-the-pages` |
| `app/components`, `app/pages`                           | What a person sees                                | anything but three.js itself                     | `three-stays-in-the-scenes`     |

No file may import itself through others (`no-cycles`). Only `app/scenes` and `app/brand` import three.js; elsewhere a type is allowed.

## Bounded contexts

A context keeps its own words. Its rule, its texts and its screens sit in different layers under the same name.

| Context         | Its question                                            | Rules                                                    | Texts and data                                                | Where it shows                                         |
| --------------- | ------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| Career          | What did Moncef do, and does it match this job?         | `shared/domain/match.ts`                                 | `content/journey`                                             | `/experience/`, the road, `match_role`, `/resume.json` |
| Method          | Craft, boosted or fusion: which one for this need?      | `shared/domain/method.ts`                                | `shared/content/method-text.ts`                               | `/software-factory/`, `assess_need`                    |
| Mind            | Which strengths answer a need, and what is missing?     | `shared/domain/mind.ts`                                  | `content/journey`                                             | `/mind/`, `explore_mind`                               |
| Radar and stars | What does Moncef use, try and follow?                   | `shared/domain/stars.ts`, `shared/domain/star-themes.ts` | `shared/content/radar.ts`, `public/stars.json`                | `/radar/`, `/stars/`                                   |
| Brand           | Which file, at which size, on which background?         | `shared/domain/mark.ts`, `app/brand`                     | `shared/content/brand.ts`                                     | `/brand/`                                              |
| Assistant       | What can Symbiose say for sure?                         | `app/assistant`                                          | `shared/content/knowledge.ts`, `shared/content/guide-text.ts` | the guide, on every page                               |
| Simulations     | What happens to a price, a payment, an address, an app? | `app/simulations`                                        | `app/simulations`, `shared/content/factory-text.ts`           | the systems and the factory, on the home page          |

Two small rules serve the articles and stand alone: `shared/domain/review.ts` (is an MCP tool well described?) and `shared/domain/quantum.ts` (is a secret at risk?).

## An agent asks

```mermaid
sequenceDiagram
  autonumber
  participant A as Agent
  participant W as Worker
  participant U as shared/application
  participant F as Static files
  A->>W: GET /about/, Accept: text/markdown
  W->>F: /raw/about.md
  F-->>W: Markdown
  W-->>A: Markdown, Vary: Accept
  A->>W: POST /mcp, tools/call match_role
  W->>W: size, JSON and headers are checked
  W->>U: answer(message, load)
  U->>F: /index.json, through load
  F-->>U: pages and roles
  U->>U: matchRole(job, roles)
  U-->>W: what matches, and what does not
  W-->>A: JSON-RPC answer, no session
```

## A visitor asks Symbiose

```mermaid
sequenceDiagram
  autonumber
  actor V as Visitor
  participant P as Guide panel
  participant S as Facts and pages
  participant M as Model of the browser, or the visitor's own
  V->>P: a question
  P->>S: which facts, which pages?
  S-->>P: public facts, passages of /index.json
  alt a model is ready, and something was found
    P->>M: the question, with only these facts
    M-->>P: the answer, word by word
  else no model, or it fails
    P->>P: takes the first fact as it is
  end
  P-->>V: the answer, and the pages to open
```

When nothing is found, the panel says so and offers the contact page. Nothing of this talk reaches the Worker.

## Where a new thing goes

| You add                         | Put it in                                                                      | And also                                                             |
| ------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| A rule                          | `shared/domain`                                                                | a test in `scripts/`, and its file in the coverage and the mutations |
| A sentence of the frame or home | `shared/content/text.ts`                                                       | both languages, or the types fail                                    |
| A sentence of another page      | `shared/content/page-text.ts`                                                  | the home page stays light                                            |
| A page or an article            | `content/en` and `content/fr`                                                  | its share picture in `public/og`                                     |
| A role                          | `content/journey/en` and `content/journey/fr`                                  | a fact in `shared/content/knowledge.ts`                              |
| A `::component` for Markdown    | `app/components/content`                                                       | its plain version in `plainMarkdown`, `server/utils/markdown.ts`     |
| A 3D scene                      | `app/scenes`, behind an `import()`                                             | HTML that does the same thing                                        |
| A tool for agents               | `shared/application/mcp.ts` and its folder, and `app/assistant/agent-tools.ts` | the version in `serverInfo`, the Connect page, `llms.txt`            |
| A file made by the build        | `server/routes`                                                                | its address in `nitro.prerender`, `nuxt.config.ts`                   |
| A big list                      | a JSON file in `public/`                                                       | loaded only by the page that shows it                                |
| A change of behaviour           | `openspec/changes`, then `openspec/specs`                                      | a browser test that a scenario names                                 |
| A decision                      | `npm run adr:new -- "Short title"`                                             | the skill that says how to apply it                                  |
