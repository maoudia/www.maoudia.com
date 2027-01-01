---
status: accepted
date: 2027-01-01
decision-makers: Moncef AOUDIA
---

# One quality report, and a drawing read in the code

## Context and Problem Statement

The results of the checks were spread over the logs of many jobs, and lost after some days. The drawings of the architecture were made by hand, so nothing said when they became wrong. How do we see the quality of `main` in one place, with drawings that stay true?

## Considered Options

- An Allure report on GitHub Pages, and C4 drawings read from the imports
- Keep the logs of GitHub Actions, and draw by hand
- A hosted quality service

## Decision Outcome

Chosen option: "An Allure report on GitHub Pages, and C4 drawings read from the imports", because RetroBoard already works this way, it costs nothing, and no account or secret is added.

### Consequences

- Good, because one link shows the rules, the browsers, the coverage and the mutations of the last run, with the history
- Good, because a drawing that is not the code stops the pull request
- Bad, because the report is public: a test name or a log must never hold a secret or a client detail
- Bad, because whoever changes an import between two parts must run `npm run c4`

## More Information

`allurerc.mjs`, `scripts/reports`, `.github/workflows/reports.yml` for the report. `scripts/arch` for the drawings and for the test of each layer rule, `npm run c4:check` keeps them. The report blocks nothing, `Checks` does.
