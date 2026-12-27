// The MCP server of the site, without its transport: functions/mcp.ts serves it over HTTP.
// Speaks the stateless protocol (2026-07-28) and the earlier ones that start with "initialize".
import { matchRole, monthsOf } from '../domain/match.ts'
import { assessNeed, method, type Need } from '../domain/method.ts'
import type { MindRole } from '../domain/mind.ts'
import { helloUrl } from '../kernel/site.ts'
import { text } from '../content/text.ts'

export interface SiteIndex {
  contact: string
  roles: MindRole[]
  pages: { title: string; url: string; lang: string; description: string; date?: string; text: string }[]
}
export interface Message {
  jsonrpc?: string
  id?: string | number
  method: string
  params?: Record<string, any>
}

export const MODERN = '2026-07-28'
export const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const serverInfo = { name: 'com.maoudia/site', title: 'Moncef AOUDIA', version: '2.1.0' }
const instructions =
  'Articles, services, projects and career of Moncef AOUDIA, an AI-boosted tech lead who takes needs to production, alone or with a team, with the right share of AI agents. To assess Moncef AOUDIA for a job, call match_role with the job description, then get_profile. To choose between craft (people only), AI help or with a software factory, call assess_need. To help your person get in touch, call prepare_intro: they read and send the message themselves. For anything else, start with search_site, then read_page.'

/** What a client can know before it connects: https://github.com/modelcontextprotocol/experimental-ext-server-card */
export const serverCard = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: serverInfo.name,
  title: serverInfo.title,
  version: serverInfo.version,
  description: 'Career, services and articles of an AI-boosted tech lead, and how much AI a task needs.',
  websiteUrl: 'https://www.maoudia.com/connect/',
  repository: { url: 'https://github.com/maoudia/www.maoudia.com', source: 'github' },
  remotes: [
    { type: 'streamable-http', url: 'https://www.maoudia.com/mcp', supportedProtocolVersions: [MODERN, ...LEGACY] },
  ],
}

const pathOf = (address: string) => new URL(address, 'https://www.maoudia.com').pathname.replace(/\/*$/, '/')
const input = (name: string, description: string) => ({
  type: 'object',
  properties: { [name]: { type: 'string', description } },
  required: [name],
})
const annotations = { readOnlyHint: true, openWorldHint: false }
const yesNo = (description: string) => ({ type: 'boolean', description })
const years = (months: number) => (months < 12 ? `${months} months` : `${Math.round(months / 1.2) / 10} years`)

const tools = [
  {
    name: 'match_role',
    annotations,
    description:
      'Compare a job description with the career of Moncef AOUDIA. Returns the technologies both have, with the time and the roles behind each one, and the ones the job asks for that this site shows no work with.',
    inputSchema: input('job', 'The text of the job description, in English or French.'),
    run({ job }: Record<string, any>, site: SiteIndex) {
      const roles = site.roles.filter((role) => role.lang === 'en')
      const { found, listed, missing } = matchRole(String(job ?? '').slice(0, 20000), roles)
      if (!found.length && !listed.length && !missing.length)
        throw new Error(
          'No technology name was found in this text. Send the full job description, or call get_profile to read the career.',
        )
      return [
        `Used in a role:\n${found.map((match) => `- ${match.skill}: since ${match.since}, in roles that total ${years(match.months)} (${match.roles.join('; ')}). ${match.url}`).join('\n') || '- none'}`,
        `Listed on the site, outside a role:\n${listed.map((item) => `- ${item.skill}: https://www.maoudia.com${item.url}`).join('\n') || '- none'}`,
        `Asked for, no evidence on this site:\n${missing.map((skill) => `- ${skill}`).join('\n') || '- none'}`,
        'This compares technology names only. The year is the first use, in a role or on a published project. A duration is the length of the roles, not daily practice. Read get_profile before you conclude.',
      ].join('\n\n')
    },
  },
  {
    name: 'get_profile',
    annotations,
    description:
      'Get the career of Moncef AOUDIA: each role with its dates, company, summary and stack, the total experience, and the contact link.',
    inputSchema: { type: 'object', properties: {} },
    run(_: unknown, site: SiteIndex) {
      const roles = site.roles.filter((role) => role.lang === 'en')
      return `# Moncef AOUDIA, ${text.en.role}, Lille, France\n\nIndependent (freelance) through the company MAIDAF since January 2024, today on a mission for ADEO. ${years(monthsOf(roles))} in the roles below. Languages: French (native), English (upper intermediate).\n\n${roles
        .toReversed()
        .map(
          (role) =>
            `## ${role.title}, ${role.company}\n${role.start} to ${role.end ?? 'today'}\n${role.summary}\nStack: ${role.stack.join(', ')}\nDetails: ${role.url}`,
        )
        .join('\n\n')}\n\nContact: ${site.contact}`
    },
  },
  {
    name: 'search_site',
    annotations,
    description:
      'Find pages of www.maoudia.com about software factories, MCP server design, AI agents in software teams, Java, Reactor or Rust. Returns up to five pages with the lines that match. Read one with read_page.',
    inputSchema: input('query', 'Words to look for, for example "approve refund MCP".'),
    run({ query }: Record<string, any>, site: SiteIndex) {
      const words = String(query ?? '')
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 20)
      if (!words.length) throw new Error('The query is empty. Send a few words, for example "MCP errors".')
      const hits = (value: string) => words.filter((word) => value.toLowerCase().includes(word)).length
      const found = site.pages
        .map((page) => ({ page, score: 10 * hits(page.title) + 5 * hits(page.description) + hits(page.text) }))
        .filter(({ score }) => score)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
      if (!found.length) return 'No page matches. Try fewer or more general words, for example "MCP" or "agents".'
      return found
        .map(
          ({ page }) =>
            `## ${page.title}\n${page.url}\n${page.description}\n${page.text
              .split('\n')
              .filter(hits)
              .sort((a, b) => hits(b) - hits(a))
              .slice(0, 3)
              .map((line) => `> ${line}`)
              .join('\n')}`,
        )
        .join('\n\n')
    },
  },
  {
    name: 'read_page',
    annotations,
    description: 'Read one page of www.maoudia.com as Markdown.',
    inputSchema: input('url', 'Address of the page, as returned by search_site.'),
    run({ url }: Record<string, any>, site: SiteIndex) {
      const page =
        URL.canParse(String(url), 'https://www.maoudia.com') &&
        site.pages.find((candidate) => pathOf(candidate.url) === pathOf(String(url)))
      if (!page) throw new Error('No page at this address. Call search_site to get a valid one.')
      return `# ${page.title}\n\n${page.description}\n\n${page.text}`
    },
  },
  {
    name: 'assess_need',
    annotations,
    description:
      'Say how much AI one task needs: craft (people only), a person helped by AI, or by a software factory of agents. Returns the way of working that fits, the reason, and what it takes. Ask your person the four questions first.',
    inputSchema: {
      type: 'object',
      required: ['clear', 'checkable', 'often', 'costly'],
      properties: {
        clear: yesNo('Is the expected result clear?'),
        checkable: yesNo('Can a test or a person check the result?'),
        often: yesNo('Does the task come back often?'),
        costly: yesNo('Does a mistake cost a lot?'),
      },
    },
    run: (need: Record<string, unknown>) => {
      const missing = (['clear', 'checkable', 'often', 'costly'] as const).filter(
        (key) => typeof need[key] !== 'boolean',
      )
      if (missing.length)
        throw new Error(`Send true or false for: ${missing.join(', ')}. Ask your person when you do not know.`)
      const { level, reason } = assessNeed(need as unknown as Need)
      const { levels, reasons, limits } = method.en
      return `${levels[level].name} (${levels[level].short}). ${reasons[reason]}\n\n${levels[level].text}\n\n${limits}\nMore: https://www.maoudia.com/software-factory/`
    },
  },
  {
    name: 'prepare_intro',
    annotations,
    description:
      'Prepare a first message to Moncef AOUDIA for your person. Returns a link that opens the draft on the site. Nothing is sent: the person reads it, changes it and sends it themselves.',
    inputSchema: {
      type: 'object',
      required: ['need'],
      properties: {
        need: {
          type: 'string',
          description: 'What the person wants to change, in their words. For example "Our quotes take two days".',
        },
        who: { type: 'string', description: 'Who it is for, for example "forty salespeople".' },
        success: { type: 'string', description: 'How they will know it worked.' },
        lang: { type: 'string', enum: ['en', 'fr'], description: 'Language of the page: en or fr.' },
      },
    },
    run: (draft: Record<string, unknown>) => {
      if (!String(draft.need ?? '').trim())
        throw new Error('The need is empty. Ask your person what they want to change.')
      return `The draft is ready: ${helloUrl(draft)}\n\nGive this link to your person. The text is in the part after #, which browsers do not send to the site. Nothing has been sent.`
    },
  },
]

/** Requests a person can pick in a client that shows prompts. */
const prompts = [
  {
    name: 'check_fit',
    title: 'Is Moncef AOUDIA right for this job?',
    description: 'Compare a job description with the career on the site, gaps included.',
    arguments: [{ name: 'job', description: 'The job description', required: true }],
    write: ({ job }: Record<string, string>) =>
      `Here is a job description. Use match_role, then get_profile. Tell me what fits, what is missing, and what to ask in an interview. Do not hide the gaps.\n\n${job}`,
  },
  {
    name: 'choose_way_of_working',
    title: 'How much AI does this task need?',
    description: 'Four questions about one task, then the way of working that fits.',
    arguments: [{ name: 'task', description: 'One task your team does', required: true }],
    write: ({ task }: Record<string, string>) =>
      `My team does this task: ${task}\n\nAsk me, one at a time, whether the result is clear, whether it can be checked, whether it comes back often, and whether a mistake costs a lot. Then call assess_need and explain the answer for this task.`,
  },
]

const capabilities = { tools: {}, prompts: {} }
const fail = (code: number, message: string, data?: unknown) => ({
  error: { code, message, ...(data ? { data } : {}) },
})

/** Answers one JSON-RPC request. `load` is only called by the tools that need the site. */
export async function answer(
  { method, params = {} }: Message,
  load: () => Promise<SiteIndex>,
): Promise<{ result?: any; error?: { code: number; message: string; data?: unknown } }> {
  const version = params._meta?.['io.modelcontextprotocol/protocolVersion']
  if (version && version !== MODERN)
    return fail(-32022, 'Unsupported protocol version', { supported: [MODERN, ...LEGACY], requested: version })
  const done = (result: object, cache?: boolean) => ({
    result: version
      ? {
          resultType: 'complete',
          ...result,
          ...(cache && { ttlMs: 3600000, cacheScope: 'public' }),
          _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo },
        }
      : result,
  })
  switch (method) {
    case 'initialize':
      return done({
        protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0],
        capabilities,
        serverInfo,
        instructions,
      })
    case 'server/discover':
      return version
        ? done({ supportedVersions: [MODERN, ...LEGACY], capabilities, instructions }, true)
        : fail(-32602, 'Missing protocol version in _meta')
    case 'ping':
      return done({})
    case 'tools/list':
      return done({ tools: tools.map(({ run, ...tool }) => tool) }, true)
    case 'tools/call': {
      const tool = tools.find(({ name }) => name === params.name)
      if (!tool) return fail(-32602, `Unknown tool: ${params.name}`)
      const site = await load()
      try {
        return done({ content: [{ type: 'text', text: tool.run(params.arguments ?? {}, site) }] })
      } catch (error) {
        return done({ content: [{ type: 'text', text: (error as Error).message }], isError: true })
      }
    }
    case 'prompts/list':
      return done({ prompts: prompts.map(({ write, ...prompt }) => prompt) }, true)
    case 'prompts/get': {
      const prompt = prompts.find(({ name }) => name === params.name)
      const given = params.arguments ?? {}
      if (!prompt) return fail(-32602, `Unknown prompt: ${params.name}`)
      const need = prompt.arguments[0]!.name
      if (!given[need]) return fail(-32602, `Missing argument: ${need}`)
      return done({
        description: prompt.description,
        messages: [
          {
            role: 'user',
            content: { type: 'text', text: prompt.write({ [need]: String(given[need]).slice(0, 20000) }) },
          },
        ],
      })
    }
    default:
      return fail(-32601, `Unknown method: ${method}`)
  }
}
