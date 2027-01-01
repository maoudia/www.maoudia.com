// The pages: find one, read it, or make one for a need.
import { blockNames } from '../../domain/blocks.ts'
import { LOBES, recall } from '../../domain/mind.ts'
import { madePath, site } from '../../kernel/site.ts'
import { annotations, oneText, type SiteIndex, type Tool } from './tool.ts'

type Page = SiteIndex['pages'][number]

const wordsOf = (query: unknown) =>
  String(query ?? '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 20)

/** The page, with the three lines that hold the most words. */
const excerpt = (page: Page, hits: (value: string) => number) =>
  `## ${page.title}\n${page.url}\n${page.description}\n${page.text
    .split('\n')
    .filter(hits)
    .sort((a, b) => hits(b) - hits(a))
    .slice(0, 3)
    .map((line) => `> ${line}`)
    .join('\n')}`

const searchSite: Tool = {
  name: 'search_site',
  annotations,
  description:
    'Find pages of www.maoudia.com about software factories, MCP server design, AI agents in software teams, Java, Reactor or Rust. Returns up to five pages with the lines that match. Read one with read_page.',
  inputSchema: oneText('query', 'Words to look for, for example "approve refund MCP".'),
  run({ query }, { pages }) {
    const words = wordsOf(query)
    if (!words.length) throw new Error('The query is empty. Send a few words, for example "MCP errors".')
    const hits = (value: string) => words.filter((word) => value.toLowerCase().includes(word)).length
    const found = pages
      .map((page) => ({ page, score: 10 * hits(page.title) + 5 * hits(page.description) + hits(page.text) }))
      .filter(({ score }) => score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
    if (!found.length) return 'No page matches. Try fewer or more general words, for example "MCP" or "agents".'
    return found.map(({ page }) => excerpt(page, hits)).join('\n\n')
  },
}

const pathOf = (address: string) => new URL(address, site.url).pathname.replace(/\/*$/, '/')

const readPage: Tool = {
  name: 'read_page',
  annotations,
  description: 'Read one page of www.maoudia.com as Markdown.',
  inputSchema: oneText('url', 'Address of the page, as returned by search_site.'),
  run({ url }, { pages }) {
    const address = String(url)
    const page = URL.canParse(address, site.url) && pages.find((one) => pathOf(one.url) === pathOf(address))
    if (!page) throw new Error('No page at this address. Call search_site to get a valid one.')
    return `# ${page.title}\n\n${page.description}\n\n${page.text}`
  },
}

const MOST_BLOCKS = 6
/** The names an agent sent, or an error with the ones that exist. */
function readBlocks(sent: unknown, known: string[]) {
  const names = Array.isArray(sent) ? sent.map(String) : []
  const unknown = names.filter((name) => !known.includes(name))
  if (unknown.length) throw new Error(`No block called ${unknown.join(', ')}. Use: ${known.join(', ')}.`)
  return [...new Set(names)].slice(0, MOST_BLOCKS)
}

const composePage: Tool = {
  name: 'compose_page',
  annotations,
  description:
    'Make a page of this site for one job or one need, to show to your person or to a hiring manager: simulations to play with, roles and proofs. Returns its link, and what the need asks for that this site does not show. You pick the blocks, the site writes the words.',
  inputSchema: {
    type: 'object',
    required: ['need'],
    properties: {
      need: {
        type: 'string',
        description:
          'The job or the need in one or two sentences, with the names of the technologies. 600 characters at most.',
      },
      blocks: {
        type: 'array',
        items: { type: 'string' },
        maxItems: MOST_BLOCKS,
        description: `Names of the blocks, most useful first. Leave it out to let the site pick. "lab address" (telecom), "lab payment", "lab order" (retail), "lab price" (retail), "lab chain" (blockchain), "role " and the end of a role link in get_profile, for example "role tech-lead", "strengths " and one of ${LOBES.join(', ')}, "tools", "timeline", "contact".`,
      },
      lang: { type: 'string', enum: ['en', 'fr'], description: 'Language of the page: en or fr.' },
    },
  },
  run(input, { roles }) {
    const need = String(input.need ?? '').trim()
    if (!need) throw new Error('The need is empty. Send the job or what your person wants to change.')
    const own = roles.filter((role) => role.lang === 'en')
    const blocks = readBlocks(input.blocks, blockNames(own.map(({ url }) => url.split('#')[1]!)))
    const { missing } = recall(need, own)
    return [
      `The page is ready: ${site.url}${madePath({ need, blocks, lang: input.lang === 'fr' ? 'fr' : 'en' })}`,
      `Not on this site: ${missing.join(', ') || 'nothing among the technologies named'}. Tell your person.`,
      'Give them this link. They can move, remove and add blocks. The need is in the part after #, which browsers do not send to the site.',
    ].join('\n\n')
  },
}

export const pageTools = [searchSite, readPage, composePage]
