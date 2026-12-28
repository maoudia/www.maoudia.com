---
status: accepted
date: 2026-12-28
decision-makers: Moncef AOUDIA
---

# WCAG 2.2 AA as the accessibility target

## Context and Problem Statement

The tests ran axe with its default rules in every material, but no document said which standard the site aims at, or what a machine cannot see. What is the target?

## Considered Options

- WCAG 2.2 level AA, with a list of what a person checks
- No stated target, only the default rules of axe, as before

## Decision Outcome

Chosen option: "WCAG 2.2 level AA, with a list of what a person checks", because a target makes a gap visible, and a tool only finds a part of the problems. It is also the target of RetroBoard. The choice of this level over another one is not recorded for this site.

### Consequences

- Good, because one document says what is checked, by whom, and what is known to be missing.
- Bad, because this is a target and not a claim of conformity: nobody has audited the site.
- Bad, because the manual checks take time at each large change.

## More Information

- [accessibility.md](../accessibility.md), and [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
