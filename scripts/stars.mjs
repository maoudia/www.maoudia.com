// Writes public/stars.json: what Moncef AOUDIA follows on GitHub, each on a shelf of shared/utils/star-themes.ts. `node scripts/stars.mjs` needs the `gh` CLI, or GITHUB_TOKEN.
import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { starSubjects } from '../shared/utils/star-themes.ts'
import { sorter } from './stars-sort.mjs'

const LOGIN = 'aoudiamoncef',
  OUT = 'public/stars.json'
// What stays out: private repositories, and what a professional page has no use for.
const OUTSIDE =
  /\b(pira(cy|ted?)|warez|torrents?|bittorrent|usenet|sabnzbd|debrid|iptv|jailbreak|nsfw|porn|adult|spotx|xmanager|\w*unlocker|pyload|sickgear|xteve|\w*manager for spotify)\b|(son|rad|lid|prowl|read|baz)arr\b|liberation prompts|\bdisregard\b|tornado ?cash|block known/i
/** No emoji on the site, and one line is enough. */
export const clean = (text) => {
  const line = String(text ?? '')
    .replace(/[\p{Cc}\p{Cf}]/gu, (mark) => (mark === '\u200D' ? mark : ' '))
    .replace(/:[a-z0-9_+-]+:/g, ' ')
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu, '')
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
    },
    when = Number(/^(20\d\d)-(0[1-9]|1[0-2])-/.exec(starredAt)?.slice(1).join(''))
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
async function page(endCursor) {
  for (let attempt = 1; ; attempt++) {
    let why
    try {
      const answer = await fetch('https://api.github.com/graphql', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: QUERY, variables: { login: LOGIN, endCursor } }),
          signal: AbortSignal.timeout(30_000),
        }),
        body = await answer.json()
      if (answer.ok && body.data?.user) return body.data.user.starredRepositories
      why = `${answer.status} ${JSON.stringify(body).slice(0, 200)}`
    } catch (error) {
      why = error.message
    }
    if (attempt === 4) throw new Error(`GitHub: ${why}`)
    console.error(`Again in ${attempt * 3} s: ${why}`)
    await new Promise((done) => setTimeout(done, attempt * 3000))
  }
}
if (import.meta.main) {
  const all = []
  for (let cursor; ;) {
    const { edges, pageInfo } = await page(cursor)
    all.push(...edges)
    process.stderr.write(`\r${all.length}`)
    if (!pageInfo.hasNextPage) break
    cursor = pageInfo.endCursor
  }
  const found = all.map(read).filter(keep)
  const old = JSON.parse(readFileSync(OUT, 'utf8')),
    before = old.list.length
  // An answer cut short would empty the page.
  if (found.length < before * 0.9) throw new Error(`${found.length} projects, ${before} before: nothing is written.`)
  const ids = starSubjects.map((one) => one.id),
    shelf = sorter(
      found,
      Object.fromEntries(old.list.map((one) => [one[0], old.subjects[one[5]]]).filter(([, id]) => ids.includes(id))),
    )
  const languages = [...new Set(found.map((one) => one.language))]
  // Two digits of the count are enough to sort, and keep the weekly change small.
  const list = found.map((one) => [
    one.name,
    clean(one.description),
    languages.indexOf(one.language),
    Number(one.stars.toPrecision(2)),
    one.when,
    ids.indexOf(shelf(one)),
    Number(one.archived),
    one.topics.slice(0, 5).join(' '),
  ])
  // Aside, then in one move: a run that stops halfway leaves the former list.
  writeFileSync(
    `${OUT}.new`,
    `{"date":"${new Date().toISOString().slice(0, 10)}","from":"https://github.com/${LOGIN}?tab=stars","columns":["name","description","language","stars","month","subject","archived","topics"],"subjects":${JSON.stringify(ids)},"languages":${JSON.stringify(languages)},"list":[\n${list.map((row) => JSON.stringify(row)).join(',\n')}\n]}\n`,
  )
  renameSync(`${OUT}.new`, OUT)
  console.log(`${list.length} projects, ${all.length - list.length} left out`)
}
