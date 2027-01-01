// The agents' side of the built site: the MCP server in both generations of the protocol, Markdown on request, the job matcher and the tool checker.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'vitest'
import worker from '../worker/index.ts'
import { wantsMarkdown } from '../worker/markdown.ts'
import { matchRole, monthsOf } from '../shared/domain/match.ts'
import { buildMind, recall } from '../shared/domain/mind.ts'
import { assessNeed, whoDoes } from '../shared/domain/method.ts'
import { reviewTools } from '../shared/domain/review.ts'

const out = '.output/public'
/** The files of the build, as Cloudflare serves them. A page that is asked in HTML is only the word page. */
const ASSETS = {
  fetch: async (url) => {
    const { pathname } = new URL(url.url ?? url)
    const file = out + pathname
    if (pathname.endsWith('/')) return new Response('page', { headers: { 'content-type': 'text/html' } })
    return existsSync(file) ? new Response(readFileSync(file)) : new Response('', { status: 404 })
  },
}
const call = (path, options) => worker.fetch(new Request(`https://www.maoudia.com${path}`, options), { ASSETS })
const post = (body, headers = {}) =>
  call('/mcp', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) })
const VERSION = 'io.modelcontextprotocol/protocolVersion'
/** A call as a 2026 client sends it: the headers repeat the body. */
const modern = (method, params = {}, headers = {}) =>
  post(
    { jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: { [VERSION]: '2026-07-28' } } },
    {
      'MCP-Protocol-Version': '2026-07-28',
      'Mcp-Method': method,
      ...(params.name && { 'Mcp-Name': params.name }),
      ...headers,
    },
  )
const legacy = async (method, params) => (await post({ jsonrpc: '2.0', id: 7, method, params })).json()

test('2026 protocol: discover, list, search, read', async () => {
  const { result } = await (await modern('server/discover')).json()
  assert.equal(result.resultType, 'complete')
  assert.equal(result.supportedVersions[0], '2026-07-28')
  const list = (await (await modern('tools/list')).json()).result
  assert.deepEqual(
    list.tools.map((tool) => tool.name),
    ['match_role', 'get_profile', 'search_site', 'read_page', 'compose_page', 'assess_need', 'prepare_intro'],
  )
  assert.ok(list.ttlMs)
  assert.equal(reviewTools(JSON.stringify(list)).findings.length, 0, 'our own tools follow our own rules')
  const found = (await (await modern('tools/call', { name: 'search_site', arguments: { query: 'MCP tools' } })).json())
    .result.content[0].text
  const page = await (
    await modern('tools/call', { name: 'read_page', arguments: { url: found.match(/https:\S+/)[0] } })
  ).json()
  assert.match(page.result.content[0].text, /^# .*\n/)
})

test('2026 protocol: what has to be refused', async () => {
  const expect = async (response, status, code) => {
    assert.equal(response.status, status)
    assert.equal((await response.json()).error.code, code)
  }
  await expect(
    await modern('tools/call', { name: 'search_site', arguments: { query: 'x' } }, { 'Mcp-Name': 'read_page' }),
    400,
    -32020,
  )
  await expect(await modern('tools/list', {}, { 'Mcp-Method': 'ping' }), 400, -32020)
  await expect(
    await post(
      { jsonrpc: '2.0', id: 1, method: 'tools/list', params: { _meta: { [VERSION]: '1900-01-01' } } },
      { 'MCP-Protocol-Version': '1900-01-01', 'Mcp-Method': 'tools/list' },
    ),
    400,
    -32022,
  )
  await expect(await modern('nothing'), 404, -32601)
  await expect(await post('{'), 400, -32700)
  await expect(await post('x'.repeat(100_001)), 413, -32600)
  await expect(await post('null'), 400, -32600)
  assert.equal((await call('/mcp')).status, 405)
  assert.equal((await post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202)
})

test('earlier protocols: initialize, and errors that help', async () => {
  assert.equal(
    (await legacy('initialize', { protocolVersion: '2025-06-18', capabilities: {} })).result.protocolVersion,
    '2025-06-18',
  )
  const { result, id } = await legacy('tools/call', { name: 'read_page', arguments: { url: '/nowhere/' } })
  assert.equal(id, 7)
  assert.ok(result.isError)
  assert.match(result.content[0].text, /search_site/)
  assert.equal(result.resultType, undefined)
  assert.ok((await legacy('tools/call', { name: 'read_page', arguments: { url: 'http://[' } })).result.isError)
  assert.equal((await legacy('nothing')).error.code, -32601)
  const profile = (await legacy('tools/call', { name: 'get_profile' })).result.content[0].text
  assert.match(profile, /Tech lead/)
  assert.match(profile, /2026-01 to today/)
})

test('the matcher says what is there and what is missing', () => {
  const role = (start, end, ...stack) => ({
    title: 'Dev',
    company: 'A',
    start,
    end,
    stack,
    summary: '',
    url: '/x',
    lang: 'en',
  })
  const roles = [role('2020-01', '2020-12', 'Java', 'Spring Boot'), role('2020-07', '2021-06', 'Java', 'Kotlin')]
  assert.equal(monthsOf(roles), 18, 'months that overlap count once')
  const result = matchRole(
    'Java, Spring and Go. JavaScript is a plus. AWS or GCP. We go fast and need a reactive mind.',
    roles,
    '2026-12',
  )
  assert.deepEqual(
    result.found.map((match) => [match.skill, match.months, match.since]),
    [
      ['Java', 18, 2020],
      ['Spring Boot', 12, 2020],
    ],
  )
  assert.deepEqual(result.missing, ['AWS', 'Go'])
  assert.deepEqual(matchRole('C# and C++, .NET, Node', roles).missing, ['.NET', 'C#', 'C++'])
  assert.deepEqual(matchRole('We will spark joy, take a rest and be swift.', roles), {
    found: [],
    listed: [],
    missing: [],
  })
  assert.deepEqual(
    matchRole('REST API, RESTful services', roles).listed.map((item) => item.skill),
    ['REST'],
  )
})

test('the way of working follows from four answers', () => {
  const fits = (clear, checkable, often, costly) => assessNeed({ clear, checkable, often, costly }).level
  assert.equal(fits(true, true, true, false), 'fusion')
  assert.equal(fits(true, true, false, false), 'boosted')
  assert.equal(fits(false, true, true, false), 'boosted')
  assert.equal(fits(true, true, true, true), 'boosted')
  assert.equal(fits(true, false, true, false), 'hand', 'nobody can check it')
  assert.equal(fits(false, true, true, true), 'hand', 'costly and vague')
  for (const level of ['hand', 'boosted', 'fusion'])
    assert.equal(whoDoes(level)[0], 'person', 'the need always starts with a person')
})

test('new tools: how much AI, and a draft that nobody sends', async () => {
  const call = async (name, args) => (await legacy('tools/call', { name, arguments: args })).result
  assert.match(
    (await call('assess_need', { clear: true, checkable: true, often: true, costly: false })).content[0].text,
    /^Fusion/,
  )
  const asked = await call('assess_need', { clear: true })
  assert.ok(asked.isError)
  assert.match(asked.content[0].text, /checkable, often, costly/)
  const {
    content: [{ text }],
  } = await call('prepare_intro', { need: 'Orders & invoices, 50% slower', lang: 'fr' })
  const link = new URL(text.match(/https:\S+/)[0])
  assert.equal(link.pathname, '/fr/hello/')
  assert.equal(link.search, '')
  assert.equal(new URLSearchParams(decodeURIComponent(link.hash.slice(1))).get('need'), 'Orders & invoices, 50% slower')
  assert.ok((await call('prepare_intro', { need: ' ' })).isError)
})

test('a recruiting agent goes from the job to a page, with the gaps', async () => {
  const call = async (name, args) => (await legacy('tools/call', { name, arguments: args })).result
  assert.match((await call('get_profile')).content[0].text, /Not on this site: rates, availability/)
  const [{ text }] = (
    await call('compose_page', { need: 'Java, Kafka & AWS', blocks: ['role tech-lead', 'lab order'], lang: 'fr' })
  ).content
  assert.match(text, /Not on this site: AWS\./)
  const link = new URL(text.match(/https:\S+/)[0])
  assert.equal(link.pathname, '/fr/made-to-measure/')
  assert.equal(link.search, '')
  const asked = new URLSearchParams(decodeURIComponent(link.hash.slice(1)))
  assert.equal(asked.get('need'), 'Java, Kafka & AWS')
  assert.equal(asked.get('blocks'), 'role tech-lead,lab order')
  const free = (await call('compose_page', { need: 'Java' })).content[0].text
  assert.match(free, /nothing among/)
  assert.doesNotMatch(free, /blocks%/)
  const wrong = await call('compose_page', { need: 'Java', blocks: ['role king'] })
  assert.ok(wrong.isError)
  assert.match(wrong.content[0].text, /role king.*role tech-lead/)
  assert.ok((await call('compose_page', { need: ' ' })).isError)
})

test('every tool is named where an agent looks for it', async () => {
  const mcp = (await legacy('tools/list')).result.tools.map(({ name }) => name)
  const webmcp = [...readFileSync('app/assistant/agent-tools.ts', 'utf8').matchAll(/^ {4}name: '(\w+)'/gm)].map(
    ([, name]) => name,
  )
  assert.equal(webmcp.length, 11)
  for (const page of [`${out}/llms.txt`, 'content/fr/connect.md', 'content/en/connect.md']) {
    const text = readFileSync(page, 'utf8')
    for (const name of [...mcp, ...webmcp]) assert.ok(text.includes(name), `${name} in ${page}`)
  }
})

test('discovery: prompts, server card and catalog agree with the server', async () => {
  const { result } = await (await modern('prompts/list')).json()
  assert.deepEqual(
    result.prompts.map((one) => one.name),
    ['check_fit', 'choose_way_of_working'],
  )
  assert.match(
    (await (await modern('prompts/get', { name: 'check_fit', arguments: { job: 'Java' } })).json()).result.messages[0]
      .content.text,
    /Java$/,
  )
  assert.equal((await legacy('prompts/get', { name: 'check_fit' })).error.code, -32602)
  const response = await call('/mcp/server-card')
  const about = await response.json()
  const { serverInfo } = (await legacy('initialize', {})).result
  assert.equal(response.headers.get('content-type'), 'application/mcp-server-card+json')
  assert.equal(about.name, serverInfo.name)
  assert.equal(about.version, serverInfo.version)
  assert.match(about.name, /^[\w.-]+\/[\w.-]+$/)
  assert.ok(about.description.length <= 100)
  const { entries } = JSON.parse(readFileSync(`${out}/.well-known/ai-catalog.json`, 'utf8'))
  assert.equal(entries[0].url, `${about.remotes[0].url}/server-card`)
})

test('a page answers in Markdown when it is asked to', async () => {
  assert.ok(wantsMarkdown('text/markdown'))
  assert.ok(wantsMarkdown('text/html;q=0.5, text/markdown'))
  assert.ok(!wantsMarkdown('text/html, text/markdown;q=0.5'))
  assert.ok(!wantsMarkdown('text/html,*/*;q=0.8'))
  assert.ok(!wantsMarkdown(null))
  assert.ok(!wantsMarkdown('text/markdown;q=0'))
  const ask = (path, accept) => call(path, { headers: { accept } })
  const answer = await ask('/fr/experience/', 'text/markdown')
  assert.match(answer.headers.get('content-type'), /^text\/markdown/)
  assert.equal(answer.headers.get('vary'), 'Accept')
  assert.match(await answer.text(), /### Tech lead/)
  assert.equal(await (await ask('/fr/experience/', 'text/html')).text(), 'page')
  assert.equal(await (await ask('/no-such-page/', 'text/markdown')).text(), 'page')
})

test('the skill index matches the skill', () => {
  const {
    skills: [skill],
  } = JSON.parse(readFileSync(`${out}/.well-known/agent-skills/index.json`, 'utf8'))
  assert.equal(
    skill.digest,
    `sha256:${createHash('sha256')
      .update(readFileSync(out + skill.url))
      .digest('hex')}`,
  )
})

test('the checker finds what is wrong', () => {
  assert.equal(reviewTools('{"a": 1}'), undefined)
  assert.equal(reviewTools('nope'), undefined)
  const rules = (tools) => reviewTools(JSON.stringify(tools)).findings.map((finding) => finding.rule)
  const good = {
    name: 'find_order',
    description: 'Find an order by its number, with its delivery and payment.',
    annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', properties: { order: { type: 'string', description: 'Number' } } },
  }
  assert.deepEqual(rules([good]), [])
  assert.deepEqual(rules([{ ...good, name: 'deleteOrder' }]), ['wrongHint'])
  assert.deepEqual(rules([{ ...good, inputSchema: { properties: { body: { type: 'object' } } } }]), [
    'openInput',
    'inputs',
  ])
  assert.deepEqual(
    rules([
      { ...good, description: '' },
      { ...good, name: 'list_orders' },
      { ...good, name: 'check-order', annotations: {} },
    ]),
    ['noDescription', 'noHint', 'mirror'],
  )
})

test('the mind links only what a role proves', () => {
  const role = (title, brings, ...stack) => ({
    title,
    company: 'A',
    start: '2020-01',
    end: '2020-12',
    stack,
    brings: brings.map((name) => ({ name, lobe: 'value', proof: 'Seen in production.' })),
    summary: '',
    url: '/x',
    lang: 'en',
  })
  const roles = [role('Dev', ['Reliable payments'], 'Java', 'Kafka'), role('Lead', ['Mentoring'], 'Kafka', 'MCP')]
  const { neurons, synapses } = buildMind(roles)
  assert.equal(neurons.length, 7)
  assert.equal(synapses.length, 7, 'six links to roles, and one from a role to the next')
  assert.ok(neurons.every(({ at }) => at.every(Number.isFinite)))
  const answer = recall('A payment service on Kafka and AWS', roles)
  assert.deepEqual(
    answer.found.map((one) => one.skill),
    ['Kafka'],
  )
  assert.deepEqual(answer.strengths, ['Reliable payments'])
  assert.deepEqual(answer.missing, ['AWS'])
})
