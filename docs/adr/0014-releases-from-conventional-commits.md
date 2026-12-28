---
status: accepted
date: 2026-12-28
decision-makers: Moncef AOUDIA
---

# Releases from Conventional Commits

## Context and Problem Statement

The titles of the commits follow a convention, but the repository never had a version, a tag or notes. A reader cannot tell what changed between two visits. How does the site say what is new?

## Considered Options

- A version and notes that follow from the titles of the commits
- No version, only the history of `main`, as before

## Decision Outcome

Chosen option: "A version and notes that follow from the titles of the commits", because the titles already say what a change is: `feat` is a minor version, `fix` a patch, `!` a major one. Any other reason is not recorded.

### Consequences

- Good, because nobody has to choose a number, and the notes start from the same titles.
- Good, because the notes say first what a visitor gains, then what changed for people who read the code.
- Good, because a person still decides when: release-please prepares a pull request, and the version exists once it is merged.
- Bad, because a bad title gives a wrong version: a check refuses the titles that do not follow the convention, not those that lie.

## More Information

- A release and a deployment are two things: [ADR-0011](0011-publish-only-from-github-actions.md) says when the site is published. The first release stays a draft until the new site is live.
- `.github/workflows/release.yml`, `scripts/commits/`, `.claude/skills/site-launch/SKILL.md`.
