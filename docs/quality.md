# Quality

What is checked, with which command, down to which floor, and when. The numbers live in the configuration: when this page and a file disagree, the file wins. Why each layer has its own kind of test is in [ADR-0010](adr/0010-each-layer-has-its-own-kind-of-test.md).

## The checks

| Question                                           | Command                                                      | Floor                                                                             | When                                              |
| -------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------- |
| Is the code clean and written the same way?        | `npm run lint`                                               | No error: complexity 12, 4 parameters, 80 lines a function, 400 a file            | Pull request, `main`                              |
| Do the layers hold?                                | `npm run arch`                                               | No forbidden import, no cycle                                                     | Pull request, `main`                              |
| Does each layer rule say no?                       | `npm test`                                                   | A site that breaks each rule, and one that breaks none                            | Pull request, `main`                              |
| Is the C4 drawing the code?                        | `npm run c4:check`                                           | No difference with `docs/architecture.md`                                         | Pull request, `main`                              |
| Is something copied?                               | `npm run duplication`                                        | 1 % at most                                                                       | Pull request, `main`                              |
| Are the decisions in order?                        | `npm run adr:check`                                          | No problem                                                                        | Pull request, `main`                              |
| Do the types agree?                                | `npm run typecheck`                                          | No error                                                                          | Pull request, `main`                              |
| Is something unused?                               | `npm run knip`                                               | Nothing                                                                           | Pull request, `main`                              |
| Are pages, links, feeds and pictures there?        | `npm test`                                                   | No broken link, 360 kB of scripts and styles on the home page                     | Pull request, `main`                              |
| Do the rules answer well?                          | `npm test`                                                   | Every test passes                                                                 | Pull request, `main`                              |
| Which lines of the rules are reached?              | `npm run coverage`                                           | Lines and functions 100 %, statements 99 %, branches 98 %                         | Pull request, `main`                              |
| Would a test see a mistake?                        | `npm run mutation`                                           | 95 % of the mistakes noticed                                                      | Pull request, `main`                              |
| Does the site work for a person?                   | `npm run e2e`                                                | No failure, no error in the console                                               | Pull request, `main`                              |
| Is it fast and well built?                         | `node scripts/lighthouse.mjs`                                | Performance 80, accessibility 100, practices 95, search 100, median of three runs | Pull request, `main`                              |
| Does the Worker compile?                           | `npx wrangler deploy --dry-run --env production`             | No error                                                                          | Pull request, `main`                              |
| Do the titles follow Conventional Commits?         | `node scripts/commits/check.mjs`                             | Every title                                                                       | Pull request, and each commit once the hook is on |
| Do specifications and browser tests agree?         | `npm run specs`                                              | Each scenario names a test, each browser test has a scenario                      | Pull request, `main`                              |
| Does a change of behaviour name its specification? | `scripts/ci/spec-gate.mjs`                                   | `Change: <name>` for a feature, a fix, a faster page or a breaking change         | Pull request                                      |
| How does the repository protect itself?            | OpenSSF Scorecard                                            | It reports                                                                        | `main`, weekly                                    |
| Are the workflows safe?                            | actionlint, zizmor                                           | No finding                                                                        | Pull request, `main`                              |
| Is the code safe?                                  | CodeQL                                                       | Alerts are fixed or explained, never dismissed in silence                         | Pull request, `main`, weekly                      |
| Are the dependencies safe?                         | `npm audit --omit=dev --audit-level=high`, dependency review | Nothing high                                                                      | Pull request; audit on `main` and weekly          |
| Does the preview answer?                           | `node scripts/smoke.mjs <address>`                           | Every line is `ok`                                                                | Pull request with a preview                       |
| Does the live site answer?                         | `node scripts/smoke.mjs https://www.maoudia.com`             | Every line is `ok`, or the previous version comes back                            | Each deployment, every night                      |
| Do the links to other sites still work?            | `node scripts/links.mjs`                                     | It reports, it does not block                                                     | Every night                                       |

`npm test`, `npm run e2e` and Lighthouse read `.output/public`: run `npm run build` first. One build at a time, and none while the browser tests run. The night run on the live site waits for the variable `CLOUDFLARE_DEPLOY`.

## The report

[maoudia.github.io/www.maoudia.com](https://maoudia.github.io/www.maoudia.com/) shows the last run on `main` in one Allure report: the rules, the browsers, the mutations, and each command of the table above that runs in `Checks`, with the history of thirty runs. The [coverage](https://maoudia.github.io/www.maoudia.com/coverage/) and the [mutations](https://maoudia.github.io/www.maoudia.com/mutation/) stand beside it. `.github/workflows/reports.yml` makes it from the results of `Checks`, nothing is run twice. It blocks nothing.

On your machine: `ALLURE_RESULTS_DIR=allure-results npm test`, then `npx allure generate allure-results`.

A browser test that only passes the second time stops a pull request. On `main` the report shows it and the site is still published. Its first try has a trace: read it, and fix the test or the site.

## Browsers

| Project   | Stands for | When                                     |
| --------- | ---------- | ---------------------------------------- |
| `desktop` | Chrome     | Pull request, `main`                     |
| `phone`   | A Pixel 7  | Pull request, `main`                     |
| `firefox` | Firefox    | Every night                              |
| `webkit`  | Safari     | Every night, it reports without blocking |

Each file of `tests/` is one thing the site does, with the same name as its specification in `openspec/specs`: journey, assistant, look, brand studio and its editor, contact. `tests/pages.spec.ts` opens every page of the sitemap. A test fails on any error the page writes in its console.

## Which rules are measured

Coverage and mutations look at the rules only: `shared/domain`, the Worker, the writers of ZIP and icon files, the sessions of the models, and the small apps of the factory. The lists are in `vitest.config.ts` and `stryker.config.mjs`. Scenes and pages belong to the browser tests, and texts to a reader. A new rule goes in both lists.

## When a check fails

1. It is a defect until the reason is known. Read the page the test saw before you change the test.
2. A mistake that no test noticed (`reports/mutation/index.html`): add the test, or remove the code nobody needs.
3. Never lower a floor, a budget or a rule to get a green check. Floors only go up.

## What no check sees

The drawing of a 3D scene, the tone of a sentence, a claim without evidence, and a name that must not be public. A person looks at those: at 320, 390, 1024 and 1440 pixels, by day and by night, in the three materials and both languages. What a machine cannot see of accessibility is in [accessibility.md](accessibility.md).
