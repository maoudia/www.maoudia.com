import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'vitest'
import { clean, keep, read } from './stars.mjs'
import { sorter } from './stars-sort.mjs'
import { starsMarkdown } from '../shared/application/stars-markdown.ts'
import { findStars, shelvesOf } from '../shared/domain/stars.ts'
import { starSubjects, starThemes } from '../shared/domain/star-themes.ts'

const stars = JSON.parse(readFileSync('public/stars.json', 'utf8'))
const names = (found) => found.map((i) => stars.list[i][0])

test('a project finds its theme, and what has no place here stays out', () => {
  const about = (name, description, topics = [], language = 'Rust') => ({ name, description, topics, language })
  const some = [
    about('a/server', 'A Model Context Protocol server', ['mcp']),
    about('a/broker', 'Kafka streams', ['kafka'], 'Java'),
    about('a/thing', 'Something else'),
    about('b/kept', 'Kafka again', ['kafka']),
  ]
  const shelf = sorter(some, { 'b/kept': 'tool-git' })
  assert.deepEqual(some.map(shelf), ['agent-mcp', 'data-messaging', 'rust-crates', 'tool-git'])
  assert.equal(clean('Fast :rocket: \u{1F680} and   small'), 'Fast and small')
  assert.ok(
    !keep({ ...about('a/b', 'fine'), hidden: true }) &&
      !keep(about('a/iptv-list', '')) &&
      keep(about('a/pirates-of-code', 'A game')),
  )
})
test('an answer from GitHub is checked value by value', () => {
  const node = {
    nameWithOwner: 'a/b',
    description: 'Fine',
    isPrivate: false,
    isArchived: false,
    stargazerCount: 3,
    primaryLanguage: { name: 'C++' },
    repositoryTopics: { nodes: [{ topic: { name: 'mcp' } }, { topic: { name: '<b>' } }] },
  }
  const starredAt = '2026-01-02T00:00:00Z'
  assert.deepEqual(read({ starredAt, node }), {
    name: 'a/b',
    description: 'Fine',
    topics: ['mcp'],
    language: 'C++',
    stars: 3,
    archived: false,
    hidden: false,
    when: 202601,
  })
  for (const wrong of [
    { nameWithOwner: '../../etc/passwd' },
    { nameWithOwner: 'a/<img>' },
    { stargazerCount: '3' },
    { stargazerCount: -1 },
    { primaryLanguage: { name: '<script>' } },
  ])
    assert.throws(() => read({ starredAt, node: { ...node, ...wrong } }), /Unexpected/)
  assert.throws(() => read({ starredAt: '2026-13-01', node }), /date/)
  assert.ok(read({ starredAt, node: { ...node, isPrivate: undefined } }).hidden)
  assert.equal(clean('A\u202E tool\u0007 in < 60s'), 'A tool in < 60s')
})
test('the list is whole, without private words or emojis', () => {
  assert.ok(
    shelvesOf(stars).every(Boolean) &&
      Object.keys(starThemes).every((theme) => stars.list.some((star) => shelvesOf(stars)[star[5]].theme === theme)),
  )
  assert.ok(
    stars.list.length > 3000 &&
      stars.list.every(
        ([name, , language, count, month, subject]) =>
          /^[\w.-]+\/[\w.-]+$/.test(name) &&
          stars.languages[language] !== undefined &&
          count >= 0 &&
          month > 201700 &&
          stars.subjects[subject],
      ),
  )
  assert.doesNotMatch(JSON.stringify(stars), /[\u{1F000}-\u{1FAFF}]/u)
})
test('the search looks everywhere, in both languages', () => {
  const kafka = findStars(stars, { words: 'kafka' })
  assert.ok(kafka.length > 5)
  assert.deepEqual(findStars(stars, { words: 'données kafka' }), findStars(stars, { words: 'DONNEES  Kafka' }))
  assert.ok(findStars(stars, { words: 'rust terminal' }).length > 3 && !findStars(stars, { words: 'zzzz' }).length)
  assert.ok(findStars(stars, { order: 'gems' }).every((i) => stars.list[i][3] < 1000 && !stars.list[i][6]))
  const top = findStars(stars, { order: 'top', year: 2020 })
  assert.ok(stars.list[top[0]][3] >= stars.list[top[1]][3] && names(top).length > 50)
})
test('the shelves: a theme is the sum of its subjects', () => {
  const all = findStars(stars, { theme: 'data' })
  const parts = starSubjects
    .filter((one) => one.theme === 'data')
    .flatMap((one) => findStars(stars, { theme: 'data', subject: one.id }))
  assert.deepEqual(
    parts.toSorted((a, b) => a - b),
    all.toSorted((a, b) => a - b),
  )
  assert.ok(
    names(findStars(stars, { subject: 'data-messaging' })).includes('apache/kafka') &&
      starsMarkdown(stars, 'fr').includes('Kafka et messages ('),
  )
})
