// Writes public/stars.json: what Moncef AOUDIA follows on GitHub, each on a shelf of shared/domain/star-themes.ts. `node scripts/stars.mjs` needs the `gh` CLI, or GITHUB_TOKEN.
import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { starSubjects } from '../shared/domain/star-themes.ts'
import { sorter } from './stars-sort.mjs'

const LOGIN = 'aoudiamoncef'
const OUT = 'public/stars.json'
// What stays out: private repositories, and what a professional page has no use for.
const OUTSIDE =
  /\b(pira(cy|ted?)|warez|torrents?|bittorrent|usenet|sabnzbd|debrid|iptv|jailbreak|nsfw|porn|adult|spotx|xmanager|\w*unlocker|pyload|sickgear|xteve|\w*manager for spotify)\b|(son|rad|lid|prowl|read|baz)arr\b|liberation prompts|\bdisregard\b|tornado ?cash|block known/i
/** No emoji on the site, and one line is enough. */
export const clean = (text) => {
  const line = String(text ?? '')
    .replace(/[\p{Cc}\p{Cf}]/gu, (mark) => (mark === '\u200D' ? mark : ' '))
    .replace(/:[a-z0-9_+-]+:/g, ' ')
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}]|\uFE0F|\u200D|\u20E3/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  return line.length > 150 ? `${line.slice(0, 149).replace(/\s\S*$/, '')}…` : line
}
export const keep = ({ hidden, name, description, topics }) =>
  !hidden && !OUTSIDE.test(`${name} ${description} ${topics.join(' ')}`.replace(/[-_/]/g, ' '))
/** An answer from the network, value by value: what does not have the expected shape stops everything, and a text loses its hidden marks. */
export function read({ starredAt, node }) {
  const check = (ok, what) => {
    if (!ok) throw new Error(`Unexpected ${what}: ${JSON.stringify(node).slice(0, 200)}`)
  }
  const when = Number(/^(20\d\d)-(0[1-9]|1[0-2])-/.exec(starredAt)?.slice(1).join(''))
  check(/^[\w.-]{1,100}\/[\w.-]{1,100}$/.test(node.nameWithOwner), 'name')
  check(when, 'date')
  check(Number.isSafeInteger(node.stargazerCount) && node.stargazerCount >= 0, 'count')
  const language = node.primaryLanguage?.name ?? ''
  check(/^[\p{L}\p{N} .+#*'()/_-]{0,60}$/u.test(language), 'language')
  // A project that does not say it is public is private.
  return {
    name: node.nameWithOwner,
    description: String(node.description ?? ''),
    topics: node.repositoryTopics.nodes
      .map((one) => one.topic.name)
      .filter((one) => /^[a-z0-9][a-z0-9-]{0,49}$/.test(one)),
    language,
    stars: node.stargazerCount,
    archived: node.isArchived === true,
    hidden: node.isPrivate !== false,
    when,
  }
}

const QUERY = `query($login:String!,$endCursor:String){user(login:$login){starredRepositories(first:100,after:$endCursor,orderBy:{field:STARRED_AT,direction:DESC}){pageInfo{hasNextPage endCursor} edges{starredAt node{nameWithOwner description isPrivate isArchived stargazerCount primaryLanguage{name} repositoryTopics(first:8){nodes{topic{name}}}}}}}}`
const token =
  import.meta.main && (process.env.GITHUB_TOKEN ?? execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim())
/** One page of the list, or the reason why there is none. */
async function ask(endCursor) {
  try {
    const answer = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: QUERY, variables: { login: LOGIN, endCursor } }),
      signal: AbortSignal.timeout(30_000),
    })
    const body = await answer.json()
    if (answer.ok && body.data?.user) return { page: body.data.user.starredRepositories }
    return { why: `${answer.status} ${JSON.stringify(body).slice(0, 200)}` }
  } catch (error) {
    return { why: error.message }
  }
}
async function askAgain(endCursor) {
  for (let attempt = 1; ; attempt++) {
    const { page, why } = await ask(endCursor)
    if (page) return page
    if (attempt === 4) throw new Error(`GitHub: ${why}`)
    console.error(`Again in ${attempt * 3} s: ${why}`)
    await new Promise((done) => setTimeout(done, attempt * 3000))
  }
}
async function download() {
  const all = []
  for (let cursor; ;) {
    const { edges, pageInfo } = await askAgain(cursor)
    all.push(...edges)
    process.stderr.write(`\r${all.length}`)
    if (!pageInfo.hasNextPage) return all
    cursor = pageInfo.endCursor
  }
}

/** The new list, in the shape of public/stars.json. A project of the former list stays on its shelf. */
function listOf(found, old) {
  const subjects = starSubjects.map((one) => one.id)
  const sorted = old.list.map((one) => [one[0], old.subjects[one[5]]]).filter(([, id]) => subjects.includes(id))
  const shelf = sorter(found, Object.fromEntries(sorted))
  const languages = [...new Set(found.map((one) => one.language))]
  // Two digits of the count are enough to sort, and keep the weekly change small.
  const list = found.map((one) => [
    one.name,
    clean(one.description),
    languages.indexOf(one.language),
    Number(one.stars.toPrecision(2)),
    one.when,
    subjects.indexOf(shelf(one)),
    Number(one.archived),
    one.topics.slice(0, 5).join(' '),
  ])
  return { subjects, languages, list }
}

/** Aside, then in one move: a run that stops halfway leaves the former list. */
function save({ subjects, languages, list }) {
  writeFileSync(
    `${OUT}.new`,
    `{"date":"${new Date().toISOString().slice(0, 10)}","from":"https://github.com/${LOGIN}?tab=stars","columns":["name","description","language","stars","month","subject","archived","topics"],"subjects":${JSON.stringify(subjects)},"languages":${JSON.stringify(languages)},"list":[\n${list.map((row) => JSON.stringify(row)).join(',\n')}\n]}\n`,
  )
  renameSync(`${OUT}.new`, OUT)
}

if (import.meta.main) {
  const all = await download()
  const found = all.map(read).filter(keep)
  const old = JSON.parse(readFileSync(OUT, 'utf8'))
  const before = old.list.length
  // An answer cut short would empty the page.
  if (found.length < before * 0.9) throw new Error(`${found.length} projects, ${before} before: nothing is written.`)
  save(listOf(found, old))
  console.log(`${found.length} projects, ${all.length - found.length} left out`)
}
