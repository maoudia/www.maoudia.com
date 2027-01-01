---
name: site-articles
description: How Moncef AOUDIA writes a blog article, from the idea to the share post. Use to plan, write, translate, review or update an article of www.maoudia.com, or to turn a section, a project or a conversation into one.
---

# Writing an article

Read `site-writing` first: it holds the voice and what stays confidential. This skill holds what is particular to an article.

An article is a **field note**: one problem somebody has, what was really done about it, what it cost, and where to start. The reader is a tech lead, a developer or a manager who has ten minutes.

## Steps

1. **Find the question.** Write it as the reader would say it aloud (« Faut-il mettre de l'IA partout ? »). Done when one article answers one question. Two questions make two articles that link to each other.
2. **Gather the evidence.** List each claim with its source: code that runs in a public project, a commit, a changelog, an official page opened today. A claim with no source leaves, or becomes an opinion that says so. Done when every claim on the list has one.
3. **Settle where Moncef speaks from.** Practised, tried once, or only read: ask if the repository does not say. The article states it in one sentence. It is the line that makes the rest believable.
4. **Write in the first language, then write the other.** Same plan, same facts, natural sentences in each. Done when both files exist, linked by `translation`.
5. **Show it.** See "What to show". Done when a reader who only looks at the drawings and the bold lines gets the message.
6. **Cut.** Remove the paragraph you are proudest of if the article stands without it. Aim at five to eight minutes of reading.
7. **Check.** Run the list at the end.

## The plan

| Part                              | What it does                                                                                                      |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Opening                           | Two or three short sentences. The problem, then the turn: the surprising or honest thing. No « dans cet article » |
| First thing to handle             | A diagram or a small simulation before the second heading                                                         |
| Body                              | Three to five headings that are statements, not topics: « L'attente se déplace », not « Analyse »                 |
| The limit                         | What failed, what it costs, when not to do it                                                                     |
| Par où commencer / Where to start | Three to five steps somebody can do next week, then one link                                                      |

Two other plans, for two other kinds of article:

- **A tutorial** (the Spring, Reactor and MongoDB articles): what you will build, the flow, prerequisites with their versions, the setup, the code step by step, how to run it, the limits, resources. The code comes from a repository that runs. In French, « on » leads the reader.
- **A comparison** (OpenSpec and LMKit, AI-DLC v1 and v2): the same table for each side, what each one catches and costs, then « which one for which situation ». No winner.

## The sound

- "I" for what Moncef did, chose or got wrong. "You" for the reader. « On » in a tutorial.
- One idea per sentence, two or three sentences per paragraph. A short sentence after a long one.
- The concrete word: « une personne relit », not « une validation humaine est opérée ».
- An analogy only if it is shorter than the explanation.
- A word in fashion is explained the first time, in six words.
- One line in bold per section at most: the one worth quoting.
- Figures only when a reader can open their source, with their date. « Much faster » beats a number nobody measured.
- Failures get their own place, told plainly. They are what readers remember.
- Several tools are named, never one vendor as the answer.

## What to show

- A `mermaid` block for a flow, a sequence or a state, eight blocks at most. Name blocks with words that have a picture in `shared/content/logos.ts`.
- `::code-steps` when code changes from one version to the next. A tree of files in a `text` block becomes folders.
- A table to compare. Three columns fit a phone.
- A component to touch when words are not enough: `method-levels`, `value-cycle`, `team-shapes`, `quantum-clock`, `agent-trap`, `look-try`. A new one needs its plain version in `server/utils/markdown.ts`.

## The header of the file

```yaml
title: 'A sentence, not a list of keywords'
description: 'What the reader gets, in two sentences. It is also the text of the share card.'
date: 'the day the content was first public'
updated: 'the day of the last real change'
tags: ['AI Agents', '...'] # four at most, existing ones first
cover: wheel # a drawing of ArticleCover.vue, its name also goes in content.config.ts
translation: '/fr/blog/<slug>/'
```

`date` is never the day of a move: text that leaves a page for an article keeps the day it appeared on that page (`git log --reverse -S"<sentence>"`). `updated` takes the new day.

## The share post

On request, a LinkedIn text in French and an X text in English. LinkedIn: the problem in the first line, three short lines of what was learned, one failure, the link, a real question. X: one idea and the link. No emoji, no wall of hashtags, two at most. Moncef posts them.

## Before you say it is done

- [ ] Both languages say the same facts, and both read as originals.
- [ ] Every product, version and date was checked on its official source today, and the article says when.
- [ ] No name of a client's team, project, tool or design. No figure without a source.
- [ ] The first screen has the problem and something to look at.
- [ ] The limits are written.
- [ ] `public/og/<slug>.png`, 1200 by 630, for each language.
- [ ] Links between related articles go both ways.
- [ ] `npm run verify` is green, and you read it on a 390 pixel screen.
