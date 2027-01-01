# Architecture Decision Records

The decisions that shape www.maoudia.com, one file each, in the [MADR 4.0](https://adr.github.io/madr/) format.
Start one with `npm run adr:new -- "Short title"`. `npm run adr:check` validates them and this index.

An accepted decision is not rewritten. To change it, write a new one and mark the old one `superseded by ADR-NNNN`.
A small clarification goes in its "More Information" section.

<!-- Written by scripts/adr/index.mjs: npm run adr:index. Do not edit by hand. -->

| ADR                                                               | Title                                                                  | Status   | Date       |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------- | -------- | ---------- |
| [0000](0000-record-the-decisions-with-madr.md)                    | Record the decisions with MADR                                         | accepted | 2026-12-28 |
| [0001](0001-a-static-site-and-one-cloudflare-worker.md)           | A static site and one Cloudflare Worker                                | accepted | 2026-12-26 |
| [0002](0002-layers-with-rules-a-tool-checks.md)                   | Layers with rules a tool checks                                        | accepted | 2026-12-28 |
| [0003](0003-content-in-markdown-in-two-languages.md)              | Content in Markdown, in two languages                                  | accepted | 2026-12-24 |
| [0004](0004-an-mcp-server-without-a-session.md)                   | An MCP server without a session, and Markdown at the address of a page | accepted | 2026-12-25 |
| [0005](0005-the-assistant-answers-from-public-facts.md)           | The assistant answers from public facts, without a model on a server   | accepted | 2026-12-26 |
| [0006](0006-the-draft-of-a-message-stays-behind-the-hash.md)      | The draft of a message stays behind the hash                           | accepted | 2026-12-25 |
| [0007](0007-3d-scenes-load-late-and-have-an-html-equivalent.md)   | 3D scenes load late and have an HTML equivalent                        | accepted | 2026-12-25 |
| [0008](0008-three-materials-driven-by-css-variables.md)           | Three materials driven by CSS variables                                | accepted | 2026-12-25 |
| [0009](0009-wcag-2-2-aa-as-the-accessibility-target.md)           | WCAG 2.2 AA as the accessibility target                                | accepted | 2026-12-28 |
| [0010](0010-each-layer-has-its-own-kind-of-test.md)               | Each layer has its own kind of test                                    | accepted | 2026-12-27 |
| [0011](0011-publish-only-from-github-actions.md)                  | Publish only from GitHub Actions, behind a switch                      | accepted | 2026-12-25 |
| [0012](0012-comments-with-giscus.md)                              | Comments with Giscus                                                   | accepted | 2021-11-13 |
| [0013](0013-search-with-algolia-and-the-page-index.md)            | Search with Algolia and the page index                                 | accepted | 2026-12-26 |
| [0014](0014-releases-from-conventional-commits.md)                | Releases from Conventional Commits                                     | accepted | 2026-12-28 |
| [0015](0015-agents-propose-checks-judge-a-person-merges.md)       | Agents propose, checks judge, a person merges                          | accepted | 2026-12-28 |
| [0016](0016-a-model-picks-blocks-and-never-writes-facts.md)       | A model picks the blocks of a page, and never writes its facts         | accepted | 2027-01-01 |
| [0017](0017-one-quality-report-and-a-drawing-read-in-the-code.md) | One quality report, and a drawing read in the code                     | accepted | 2027-01-01 |
| [0018](0018-publish-the-pages-that-were-checked.md)               | Publish the pages that were checked                                    | accepted | 2027-01-01 |
