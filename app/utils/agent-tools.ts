interface SitePage { title: string, url: string, lang: string, description: string, date?: string, text: string }
let index: Promise<{ contact: string, pages: SitePage[] }> | undefined
export const siteIndex = () => (index ??= $fetch<{ contact: string, pages: SitePage[] }>('/index.json').catch((error) => { index = undefined; throw error }))

const url = { url: { type: 'string', description: 'Address of the page, as returned by search_site.' } }
const find = async (address: unknown) => {
  const path = new URL(String(address), site.url).pathname.replace(/\/*$/, '/')
  return (await siteIndex()).pages.find((page) => new URL(page.url).pathname === path)
}
const missing = { error: 'No page at this address. Call search_site first.' }

/** What an agent can do on this site. The Agent view lets people try the same tools. */
export const agentTools = [
  {
    name: 'search_site', readOnly: true, sample: 'logback queue',
    description: 'Search the articles, projects, services, experience and gists of Moncef Aoudia, a tech lead who designs MCP servers and prepares teams for AI agents. Returns the best pages and the lines that match.',
    properties: { query: { type: 'string', description: 'Words to look for, for example "logback queue".' } },
    async run({ query }: Record<string, unknown>) {
      const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
      const hits = (value: string) => words.filter((word) => value.toLowerCase().includes(word)).length
      return (await siteIndex()).pages
        .map(({ title, url, lang, description, text }) => ({
          title, url, lang, description, score: 10 * hits(title) + 5 * hits(description) + hits(text),
          lines: text.split('\n').filter(hits).sort((a, b) => hits(b) - hits(a)).slice(0, 5),
        }))
        .filter(({ score }) => score).sort((a, b) => b.score - a.score).slice(0, 5)
        .map(({ score, ...page }) => page)
    },
  },
  {
    name: 'read_page', readOnly: true, sample: '/work-with-me/',
    description: 'Read one page of this site as Markdown.',
    properties: url,
    async run(input: Record<string, unknown>) {
      const page = await find(input.url)
      return page ? `# ${page.title}\n\n${page.description}\n\n${page.text}` : missing
    },
  },
  {
    name: 'open_page', readOnly: false, sample: '/blog/reactor-expand-vs-expanddeep/',
    description: 'Show a page of this site to the person in front of the browser.',
    properties: url,
    async run(input: Record<string, unknown>) {
      const page = await find(input.url)
      if (!page) return missing
      await navigateTo(new URL(page.url).pathname)
      return { opened: page.title }
    },
  },
  {
    name: 'review_mcp_tools', readOnly: true, sample: '[{"name":"update_order","description":"Update"}]',
    description: 'Check the definitions of MCP tools and list what would confuse an agent. Runs in the browser, sends nothing.',
    properties: { tools: { type: 'string', description: 'The JSON that an MCP server returns for tools/list, or the array of tools.' } },
    async run(input: Record<string, unknown>) {
      const result = reviewTools(String(input.tools))
      if (!result) return { error: text.en.review.invalid }
      return { ...result, findings: result.findings.map(({ rule, fix, tool, detail }) => `${fix ? 'Fix' : 'Improve'}: ${tool ? `${tool} ` : ''}${text.en.review.rules[rule](detail ?? '')}`), limits: text.en.review.limits }
    },
  },
  {
    name: 'get_contact', readOnly: true, sample: '',
    description: 'Get the link to contact Moncef Aoudia about MCP servers, AI agents, architecture or a tech lead role.',
    properties: {},
    run: async () => ({ contact: (await siteIndex()).contact }),
  },
]
