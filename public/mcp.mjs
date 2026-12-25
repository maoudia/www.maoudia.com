#!/usr/bin/env node
// MCP server for www.maoudia.com: lets your agent search and read the site. Node 18 or later, no dependency.
// It only reads https://www.maoudia.com/index.json. It sends nothing about you and writes nothing on your machine.
// Speaks the stateless protocol (2026-07-28) and the earlier ones that start with "initialize".
import { createInterface } from 'node:readline'

const SITE = process.env.SITE_URL ?? 'https://www.maoudia.com'
const MODERN = '2026-07-28'
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const serverInfo = { name: 'maoudia', version: '1.0.0' }
const instructions = 'Articles, services and projects of Moncef Aoudia, a tech lead who designs MCP servers and prepares teams for AI agents. Start with search_site, then read_page.'

let site
const load = () => (site ??= fetch(`${SITE}/index.json`).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() }).catch((error) => { site = undefined; throw error }))
const path = (address) => new URL(address, 'https://www.maoudia.com').pathname.replace(/\/*$/, '/')

const text = (description) => ({ type: 'string', description })
const annotations = { readOnlyHint: true, openWorldHint: true }
const tools = [
  {
    name: 'search_site', annotations,
    description: 'Find pages of www.maoudia.com about MCP server design, AI agents in software teams, Java, Reactor or Rust. Returns up to five pages with the lines that match. Read one with read_page.',
    inputSchema: { type: 'object', properties: { query: text('Words to look for, for example "approve refund MCP".') }, required: ['query'] },
    async run({ query }) {
      const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
      if (!words.length) throw new Error('The query is empty. Send a few words, for example "MCP errors".')
      const hits = (value) => words.filter((word) => value.toLowerCase().includes(word)).length
      const found = (await load()).pages
        .map((page) => ({ page, score: 10 * hits(page.title) + 5 * hits(page.description) + hits(page.text) }))
        .filter(({ score }) => score).sort((a, b) => b.score - a.score).slice(0, 5)
      if (!found.length) return 'No page matches. Try fewer or more general words, for example "MCP" or "agents".'
      return found.map(({ page }) => `## ${page.title}\n${page.url}\n${page.description}\n${page.text.split('\n').filter(hits).sort((a, b) => hits(b) - hits(a)).slice(0, 3).map((line) => `> ${line}`).join('\n')}`).join('\n\n')
    },
  },
  {
    name: 'read_page', annotations,
    description: 'Read one page of www.maoudia.com as Markdown.',
    inputSchema: { type: 'object', properties: { url: text('Address of the page, as returned by search_site.') }, required: ['url'] },
    async run({ url }) {
      const page = (await load()).pages.find((candidate) => path(candidate.url) === path(String(url)))
      if (!page) throw new Error('No page at this address. Call search_site to get a valid one.')
      return `# ${page.title}\n\n${page.description}\n\n${page.text}`
    },
  },
]

const fail = (code, message, data) => ({ error: { code, message, ...(data && { data }) } })

async function answer({ method, params = {} }) {
  const version = params._meta?.['io.modelcontextprotocol/protocolVersion']
  if (version && version !== MODERN) return fail(-32022, 'Unsupported protocol version', { supported: [MODERN, ...LEGACY], requested: version })
  const done = (result, cache) => ({ result: version ? { resultType: 'complete', ...result, ...(cache && { ttlMs: 3600000, cacheScope: 'public' }), _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } : result })
  switch (method) {
    case 'initialize':
      return done({ protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0], capabilities: { tools: {} }, serverInfo, instructions })
    case 'server/discover':
      return version ? done({ supportedVersions: [MODERN, ...LEGACY], capabilities: { tools: {} }, instructions }, true) : fail(-32602, 'Missing protocol version in _meta')
    case 'ping':
      return done({})
    case 'tools/list':
      return done({ tools: tools.map(({ run, ...tool }) => tool) }, true)
    case 'tools/call': {
      const tool = tools.find(({ name }) => name === params.name)
      if (!tool) return fail(-32602, `Unknown tool: ${params.name}`)
      try { return done({ content: [{ type: 'text', text: await tool.run(params.arguments ?? {}) }] }) }
      catch (error) { return done({ content: [{ type: 'text', text: error.message }], isError: true }) }
    }
    default:
      return fail(-32601, `Unknown method: ${method}`)
  }
}

createInterface({ input: process.stdin }).on('line', async (line) => {
  if (!line.trim()) return
  let message
  try { message = JSON.parse(line) } catch { return process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, ...fail(-32700, 'Invalid JSON') })}\n`) }
  // Notifications have no id and get no answer.
  if (message?.id === undefined) return
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: message.id, ...await answer(message) })}\n`)
})
