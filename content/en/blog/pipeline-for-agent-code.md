---
title: "A pipeline that can say no to agents"
description: "Agents write most of the code of RetroBoard. These are the gates each change goes through, and what each one is there to catch."
date: "2026-12-25"
updated: "2026-12-25"
tags: ["AI Agents", "CI/CD", "GitHub Actions", "Cloudflare"]
cover: pipeline
translation: "/fr/blog/un-pipeline-pour-le-code-des-agents/"
---

Agents write all the code of [RetroBoard](https://github.com/maoudia/RetroBoard): no commit is human, I only write the specifications. I cannot read every line at the speed they write. So the repository has to refuse bad changes by itself, and keep my attention for the decisions.

Everything below is in the [workflows of the repository](https://github.com/maoudia/RetroBoard/tree/main/.github/workflows).

```mermaid
flowchart LR
  pr[Pull request] --> spec[Spec gate]
  pr --> checks[Lint, types, architecture, unit tests]
  pr --> mut[Mutation tests]
  pr --> sec[Security]
  spec & checks & mut & sec --> main[Merge]
  main --> e2e[Browser tests]
  e2e --> deploy[Deploy]
  deploy --> smoke{Smoke test}
  smoke -- fails --> back[Roll back]
  smoke -- passes --> live[Live]
```

## 1. A change must name its reason

An agent can write a feature nobody asked for, and write it well. The spec gate reads the pull request and looks for the specification it belongs to. A feature, a fix or a performance change without one does not pass.

This is the cheapest gate and the one that saves the most review time. I read a short specification before the code exists, when changing my mind is free.

## 2. The structure is a test

"Keep the domain independent from the interface" is a rule that agents follow until they need a shortcut. Here it is a check on imports. A file in the domain that imports the interface fails the build, and the message says which import broke which rule.

The same job looks for unused code. Agents tend to leave the old version next to the new one.

## 3. The tests are tested too

An agent under pressure to make tests pass can write tests that check nothing. Coverage does not see it: the line ran, so it counts.

Mutation testing does. A tool changes the code on purpose, for example `<` into `<=`, and runs the tests again. If they still pass, nobody was checking that line. On a pull request, only the changed files are mutated, and one survivor is enough to fail.

```mermaid
sequenceDiagram
  participant T as Mutation tool
  participant C as Changed file
  participant U as Unit tests
  T->>C: Replace < with <=
  T->>U: Run
  alt A test fails
    U-->>T: The mutant is caught
  else All tests pass
    U-->>T: The mutant survives, the pull request fails
  end
```

## 4. Only what is green goes live

The deployment does not trust the event that started it. It asks GitHub whether the checks succeeded for this exact commit, and whether the commit is still the latest one. If not, it stops.

After the deployment, a smoke test talks to the real site. When it fails, the previous version comes back without waiting for me, and the run stays red so that someone looks.

## 5. A gate that lies stops blocking

The Safari engine runs in software on the Linux machines of the CI, and its failures changed from one run to the next. The same tests pass on a Mac. For a while, that kind of result teaches everyone, agents included, that a red check can be ignored.

So that job still reports, and it no longer blocks. The other browsers do. A gate is only worth something if red always means "stop".

## What stays with a person

The gates answer "is it correct?". They cannot answer "should it exist?". I keep the specifications, the architecture decisions and what the product promises to its users.

This website uses the same ideas at a smaller size: checks, browser tests, a preview for each pull request, a smoke test and a rollback. The [workflows are public](https://github.com/maoudia/www.maoudia.com/tree/main/.github/workflows) too.

If your team is starting with agents, start with the gate that would have caught your last incident. I can [help you choose it](/work-with-me/).
