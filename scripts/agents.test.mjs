// Runs the MCP server against the built site, with both generations of the protocol, and the tool checker.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createInterface } from 'node:readline'
import { after, test } from 'node:test'
import { reviewTools } from '../shared/utils/review.ts'

const out = '.output/public'
const http = createServer((_, response) => response.end(readFileSync(`${out}/index.json`)))
await new Promise((resolve) => http.listen(0, resolve))
const server = spawn(process.execPath, [`${out}/mcp.mjs`], { env: { ...process.env, SITE_URL: `http://localhost:${http.address().port}` }, stdio: ['pipe', 'pipe', 'inherit'] })
after(() => { server.kill(); http.close() })
const waiting = new Map()
createInterface({ input: server.stdout }).on('line', (line) => { const message = JSON.parse(line); waiting.get(message.id)(message) })
let id = 0
const call = (method, params) => new Promise((resolve) => { waiting.set(++id, resolve); server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`) })
const _meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {} }

test('2026 protocol: discover, list, search, read', async () => {
  const { result } = await call('server/discover', { _meta })
  assert.equal(result.resultType, 'complete'); assert.equal(result.supportedVersions[0], '2026-07-28'); assert.equal(result.cacheScope, 'public')
  const list = (await call('tools/list', { _meta })).result
  assert.deepEqual(list.tools.map((tool) => tool.name), ['search_site', 'read_page']); assert.ok(list.ttlMs)
  assert.equal(reviewTools(JSON.stringify(list)).findings.length, 0, 'our own tools follow our own rules')
  const found = (await call('tools/call', { _meta, name: 'search_site', arguments: { query: 'MCP tools' } })).result.content[0].text
  const url = found.match(/https:\S+/)[0]
  assert.match((await call('tools/call', { _meta, name: 'read_page', arguments: { url } })).result.content[0].text, /^# .*\n/)
  assert.equal((await call('tools/list', { _meta: { ..._meta, 'io.modelcontextprotocol/protocolVersion': '1900-01-01' } })).error.code, -32022)
})

test('earlier protocols: initialize, and errors that help', async () => {
  assert.equal((await call('initialize', { protocolVersion: '2025-06-18', capabilities: {} })).result.protocolVersion, '2025-06-18')
  const { result } = await call('tools/call', { name: 'read_page', arguments: { url: '/nowhere/' } })
  assert.ok(result.isError); assert.match(result.content[0].text, /search_site/); assert.equal(result.resultType, undefined)
  assert.equal((await call('nothing')).error.code, -32601)
})

test('the skill index matches the skill', () => {
  const { skills: [skill] } = JSON.parse(readFileSync(`${out}/.well-known/agent-skills/index.json`, 'utf8'))
  assert.equal(skill.digest, `sha256:${createHash('sha256').update(readFileSync(out + skill.url)).digest('hex')}`)
})

test('the checker finds what is wrong', () => {
  assert.equal(reviewTools('{"a": 1}'), undefined); assert.equal(reviewTools('nope'), undefined)
  const rules = (tools) => reviewTools(JSON.stringify(tools)).findings.map((finding) => finding.rule)
  const good = { name: 'find_order', description: 'Find an order by its number, with its delivery and payment.', annotations: { readOnlyHint: true }, inputSchema: { type: 'object', properties: { order: { type: 'string', description: 'Number' } } } }
  assert.deepEqual(rules([good]), [])
  assert.deepEqual(rules([{ ...good, name: 'deleteOrder' }]), ['wrongHint'])
  assert.deepEqual(rules([{ ...good, inputSchema: { properties: { body: { type: 'object' } } } }]), ['openInput', 'inputs'])
  assert.deepEqual(rules([{ ...good, description: '' }, { ...good, name: 'list_orders' }, { ...good, name: 'check-order', annotations: {} }]), ['noDescription', 'noHint', 'mirror'])
})
