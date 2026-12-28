// The pages: find one, then read it.
import { site } from '../../kernel/site.ts'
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

export const pageTools = [searchSite, readPage]
