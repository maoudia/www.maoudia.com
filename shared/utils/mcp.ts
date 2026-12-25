// The MCP server of the site, without its transport: functions/mcp.ts serves it over HTTP.
// Speaks the stateless protocol (2026-07-28) and the earlier ones that start with "initialize".
import { matchRole, monthsOf, type Role } from './match.ts'

export interface SiteIndex { contact: string, roles: Role[], pages: { title: string, url: string, lang: string, description: string, date?: string, text: string }[] }
export interface Message { jsonrpc?: string, id?: string | number, method: string, params?: Record<string, any> }

export const MODERN = '2026-07-28'
export const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const serverInfo = { name: 'maoudia', version: '2.0.0' }
const instructions = 'Articles, services, projects and career of Moncef Aoudia, a tech lead who designs MCP servers and prepares teams for AI agents. To assess Moncef for a job, call match_role with the job description, then get_profile. For anything else, start with search_site, then read_page.'

const pathOf = (address: string) => new URL(address, 'https://www.maoudia.com').pathname.replace(/\/*$/, '/')
const input = (name: string, description: string) => ({ type: 'object', properties: { [name]: { type: 'string', description } }, required: [name] })
const annotations = { readOnlyHint: true, openWorldHint: false }
const years = (months: number) => months < 12 ? `${months} months` : `${Math.round(months / 1.2) / 10} years`

const tools = [
  {
    name: 'match_role', annotations,
    description: 'Compare a job description with the career of Moncef Aoudia. Returns the technologies both have, with the time and the roles behind each one, and the ones the job asks for that this site shows no work with.',
    inputSchema: input('job', 'The text of the job description, in English or French.'),
    run({ job }: Record<string, string>, site: SiteIndex) {
      const roles = site.roles.filter((role) => role.lang === 'en')
      const { found, listed, missing } = matchRole(String(job ?? '').slice(0, 20000), roles)
      if (!found.length && !listed.length && !missing.length) throw new Error('No technology name was found in this text. Send the full job description, or call get_profile to read the career.')
      return [
        `Used in a role:\n${found.map((match) => `- ${match.skill}: in roles that total ${years(match.months)} (${match.roles.join('; ')}). ${match.url}`).join('\n') || '- none'}`,
        `Listed on the site, outside a role:\n${listed.map((item) => `- ${item.skill}: https://www.maoudia.com${item.url}`).join('\n') || '- none'}`,
        `Asked for, no evidence on this site:\n${missing.map((skill) => `- ${skill}`).join('\n') || '- none'}`,
        'This compares technology names only. A duration is the length of the roles that used it, not daily practice. Read get_profile before you conclude.',
      ].join('\n\n')
    },
  },
  {
    name: 'get_profile', annotations,
    description: 'Get the career of Moncef Aoudia: each role with its dates, company, summary and stack, the total experience, and the contact link.',
    inputSchema: { type: 'object', properties: {} },
    run(_: unknown, site: SiteIndex) {
      const roles = site.roles.filter((role) => role.lang === 'en')
      return `# Moncef Aoudia, tech lead, Lille, France\n\n${years(monthsOf(roles))} in the roles below. Languages: French (native), English (upper intermediate).\n\n${roles.toReversed().map((role) => `## ${role.title}, ${role.company}\n${role.start} to ${role.end ?? 'today'}\n${role.summary}\nStack: ${role.stack.join(', ')}\nDetails: ${role.url}`).join('\n\n')}\n\nContact: ${site.contact}`
    },
  },
  {
    name: 'search_site', annotations,
    description: 'Find pages of www.maoudia.com about MCP server design, AI agents in software teams, Java, Reactor or Rust. Returns up to five pages with the lines that match. Read one with read_page.',
    inputSchema: input('query', 'Words to look for, for example "approve refund MCP".'),
    run({ query }: Record<string, string>, site: SiteIndex) {
      const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean).slice(0, 20)
      if (!words.length) throw new Error('The query is empty. Send a few words, for example "MCP errors".')
      const hits = (value: string) => words.filter((word) => value.toLowerCase().includes(word)).length
      const found = site.pages
        .map((page) => ({ page, score: 10 * hits(page.title) + 5 * hits(page.description) + hits(page.text) }))
        .filter(({ score }) => score).sort((a, b) => b.score - a.score).slice(0, 5)
      if (!found.length) return 'No page matches. Try fewer or more general words, for example "MCP" or "agents".'
      return found.map(({ page }) => `## ${page.title}\n${page.url}\n${page.description}\n${page.text.split('\n').filter(hits).sort((a, b) => hits(b) - hits(a)).slice(0, 3).map((line) => `> ${line}`).join('\n')}`).join('\n\n')
    },
  },
  {
    name: 'read_page', annotations,
    description: 'Read one page of www.maoudia.com as Markdown.',
    inputSchema: input('url', 'Address of the page, as returned by search_site.'),
    run({ url }: Record<string, string>, site: SiteIndex) {
      const page = URL.canParse(String(url), 'https://www.maoudia.com') && site.pages.find((candidate) => pathOf(candidate.url) === pathOf(String(url)))
      if (!page) throw new Error('No page at this address. Call search_site to get a valid one.')
      return `# ${page.title}\n\n${page.description}\n\n${page.text}`
    },
  },
]

const fail = (code: number, message: string, data?: unknown) => ({ error: { code, message, ...(data ? { data } : {}) } })

/** Answers one JSON-RPC request. `load` is only called by the tools that need the site. */
export async function answer({ method, params = {} }: Message, load: () => Promise<SiteIndex>): Promise<{ result?: any, error?: { code: number, message: string, data?: unknown } }> {
  const version = params._meta?.['io.modelcontextprotocol/protocolVersion']
  if (version && version !== MODERN) return fail(-32022, 'Unsupported protocol version', { supported: [MODERN, ...LEGACY], requested: version })
  const done = (result: object, cache?: boolean) => ({ result: version ? { resultType: 'complete', ...result, ...(cache && { ttlMs: 3600000, cacheScope: 'public' }), _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } : result })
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
      const site = await load()
      try { return done({ content: [{ type: 'text', text: tool.run(params.arguments ?? {}, site) }] }) }
      catch (error) { return done({ content: [{ type: 'text', text: (error as Error).message }], isError: true }) }
    }
    default:
      return fail(-32601, `Unknown method: ${method}`)
  }
}
