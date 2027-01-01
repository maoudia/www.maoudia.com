let index: Promise<SiteIndex> | undefined
export const siteIndex = () =>
  (index ??= $fetch<SiteIndex>('/index.json').catch((error) => {
    index = undefined
    throw error
  }))

const url = { url: { type: 'string', description: 'Address of the page, as returned by search_site.' } }
const find = async (address: unknown) => {
  const path = new URL(String(address), site.url).pathname.replace(/\/*$/, '/')
  return (await siteIndex()).pages.find((page) => new URL(page.url).pathname === path)
}
/** An agent sends JSON as a text, or the object itself. Anything else is empty. */
function objectOf(value: unknown): Record<string, unknown> {
  try {
    return (typeof value === 'string' ? JSON.parse(value) : value) ?? {}
  } catch {
    return {}
  }
}
const missing = { error: 'No page at this address. Call search_site first.' }

/** What an agent can do on this site. The Agent view lets people try the same tools. */
export const agentTools = [
  {
    name: 'search_site',
    readOnly: true,
    sample: 'logback queue',
    description:
      'Search the articles, projects, services, experience and gists of Moncef AOUDIA, a tech lead who designs MCP servers and prepares teams for AI agents. Returns the best pages and the lines that match.',
    properties: { query: { type: 'string', description: 'Words to look for, for example "logback queue".' } },
    async run({ query }: Record<string, unknown>) {
      const words = String(query ?? '')
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
      const hits = (value: string) => words.filter((word) => value.toLowerCase().includes(word)).length
      return (await siteIndex()).pages
        .map(({ title, url, lang, description, text }) => ({
          title,
          url,
          lang,
          description,
          score: 10 * hits(title) + 5 * hits(description) + hits(text),
          lines: text
            .split('\n')
            .filter(hits)
            .sort((a, b) => hits(b) - hits(a))
            .slice(0, 5),
        }))
        .filter(({ score }) => score)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(({ score, ...page }) => page)
    },
  },
  {
    name: 'read_page',
    readOnly: true,
    sample: '/work-with-me/',
    description: 'Read one page of this site as Markdown.',
    properties: url,
    async run(input: Record<string, unknown>) {
      const page = await find(input.url)
      return page ? `# ${page.title}\n\n${page.description}\n\n${page.text}` : missing
    },
  },
  {
    name: 'open_page',
    readOnly: false,
    sample: '/blog/reactor-expand-vs-expanddeep/',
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
    name: 'match_role',
    readOnly: true,
    sample: 'Tech lead, Java, Kafka, Kubernetes, AWS',
    description:
      'Compare a job description with the career of Moncef AOUDIA. Returns the technologies both have, with the roles and months behind each, and the ones with no evidence on this site.',
    properties: { job: { type: 'string', description: 'The text of the job description, in English or French.' } },
    async run({ job }: Record<string, unknown>) {
      return {
        ...matchRole(
          String(job ?? '').slice(0, 20000),
          (await siteIndex()).roles.filter((role) => role.lang === 'en'),
        ),
        limits: text.en.match.limits,
      }
    },
  },
  {
    name: 'explore_mind',
    readOnly: false,
    sample: 'A tech lead for a Kafka platform, with MCP agents',
    description:
      'Show the skills of Moncef AOUDIA as a 3D network of neurons, and light the ones a need calls for, in front of the person. Returns the same evidence: technologies with months of practice, strengths, roles, and what is missing.',
    properties: {
      need: { type: 'string', description: 'What the person needs, in their own words, in English or French.' },
    },
    async run({ need }: Record<string, unknown>) {
      const words = String(need ?? '')
        .trim()
        .slice(0, 600)
      if (!words) return { error: 'The need is empty. Ask the person what they want to change.' }
      const lang = langOf(location.pathname)
      const roles = (await siteIndex()).roles.filter((role) => role.lang === lang)
      const { found, strengths, roles: close, missing } = recall(words, roles)
      useState('need', () => '').value = words
      await navigateTo(lang === 'fr' ? '/fr/mind/' : '/mind/')
      return {
        technologies: found.map(({ skill, months }) => ({ skill, months })),
        strengths,
        roles: close,
        missing,
        limits: text.en.match.limits,
      }
    },
  },
  {
    name: 'compose_page',
    readOnly: false,
    sample: '{"need":"An online store that must take payments safely"}',
    description: `Compose a page for the need of the person and show it to them: simulations they can play with, roles and proofs of Moncef AOUDIA. You pick the blocks, the site writes the words. Without blocks, the site picks them.`,
    properties: {
      page: {
        type: 'string',
        description: `JSON with need (in the words of the person), and if you want to choose, blocks: an array of up to 6 among {"kind":"lab","id":"address|payment|order|price|chain"}, {"kind":"role","id":"nordnet|massa|tech-lead|retroboard|lmkit|website"}, {"kind":"strengths","lobe":"value|people|agile|agents|code|data|platform"}, {"kind":"tools","names":["Kafka"]}, {"kind":"timeline"}, {"kind":"contact"}.`,
      },
    },
    async run(input: Record<string, unknown>) {
      const page = objectOf(input.page)
      const need = String(page.need ?? '')
        .trim()
        .slice(0, 600)
      if (!need) return { error: 'The need is empty. Ask the person what they want to change.' }
      // Only for this tool: the home page does not carry it.
      const { cleanBlocks, composeByRules, keyOf } = await import('./composer')
      const lang = langOf(location.pathname)
      const roles = (await siteIndex()).roles
        .filter((role) => role.lang === lang)
        .map((role) => ({ ...role, id: role.url.split('#')[1] ?? '' }))
      const chosen = Array.isArray(page.blocks) ? cleanBlocks(page.blocks, roles) : []
      const blocks = (chosen.length ? chosen : composeByRules(need, roles).blocks).filter(({ kind }) => kind !== 'look')
      useMade().value = {
        need,
        blocks,
        by: chosen.length ? 'agent' : 'rules',
        model: '',
        failed: false,
        unsure: false,
      }
      await navigateTo(lang === 'fr' ? '/fr/made-to-measure/' : '/made-to-measure/')
      return {
        shown: blocks,
        link: location.origin + madePath({ need, blocks: blocks.map(keyOf), lang }),
        missing: recall(need, roles).missing,
        limits: text.en.match.limits,
      }
    },
  },
  {
    name: 'assess_need',
    readOnly: true,
    sample: '{"clear":true,"checkable":true,"often":true,"costly":false}',
    description:
      'Say how much AI one task needs: craft (people only), a person helped by AI, or a software factory of agents. Ask the person the four questions first. The portrait and the guide of the page show the answer.',
    properties: {
      task: {
        type: 'string',
        description:
          'JSON with four booleans: clear (the expected result is clear), checkable (a test or a person can check it), often (it comes back often), costly (a mistake costs a lot).',
      },
    },
    async run(input: Record<string, unknown>) {
      const need: Partial<Need> = objectOf(input.task)
      const missing = (['clear', 'checkable', 'often', 'costly'] as const).filter(
        (key) => typeof need[key] !== 'boolean',
      )
      if (missing.length)
        return { error: `Send true or false for: ${missing.join(', ')}. Ask the person when you do not know.` }
      const { level, reason } = assessNeed(need as Need)
      const words = method.en
      useLevel().value = level
      return {
        fits: words.levels[level].name,
        why: words.reasons[reason],
        how: words.levels[level].text,
        limits: words.limits,
      }
    },
  },
  {
    name: 'prepare_intro',
    readOnly: false,
    sample: '{"need":"Our quotes take two days","who":"Forty salespeople"}',
    description:
      'Prepare a first message to Moncef AOUDIA and open it in front of the person. Nothing is sent: the person reads it, changes it and sends it.',
    properties: {
      draft: {
        type: 'string',
        description:
          'JSON with need (what the person wants to change), and if known who (who it is for) and success (how they will know it worked).',
      },
    },
    async run(input: Record<string, unknown>) {
      const draft = objectOf(input.draft)
      if (!String(draft.need ?? '').trim())
        return { error: 'The need is empty. Ask the person what they want to change.' }
      const { pathname, hash } = new URL(helloPath({ ...draft, lang: langOf(location.pathname) }), location.origin)
      await navigateTo(pathname + hash)
      return { opened: pathname, sent: false, next: 'The person reads the draft and sends it.' }
    },
  },
  {
    name: 'set_look',
    readOnly: false,
    sample: '{"material":"glass","hour":20,"depth":0.9}',
    description: 'Change how this site looks for the person in front of the browser. Send only what should change.',
    properties: {
      look: {
        type: 'string',
        description:
          'JSON with any of: material (glass, soft or matte), hour (0 to 24, sets sky and night), hue (0 to 360), depth and energy (0 to 1; energy 0 stops all motion).',
      },
    },
    async run(input: Record<string, unknown>) {
      const part = cleanLook(objectOf(input.look))
      if (!Object.keys(part).length) return { error: 'Nothing to change. Example: {"material":"soft","hour":9}' }
      const { look, set } = useLook()
      set(part)
      return { look: look.value }
    },
  },
  {
    name: 'review_mcp_tools',
    readOnly: true,
    sample: '[{"name":"update_order","description":"Update"}]',
    description:
      'Check the definitions of MCP tools and list what would confuse an agent. Runs in the browser, sends nothing.',
    properties: {
      tools: {
        type: 'string',
        description: 'The JSON that an MCP server returns for tools/list, or the array of tools.',
      },
    },
    async run(input: Record<string, unknown>) {
      const result = reviewTools(String(input.tools))
      if (!result) return { error: text.en.review.invalid }
      return {
        ...result,
        findings: result.findings.map(
          ({ rule, fix, tool, detail }) =>
            `${fix ? 'Fix' : 'Improve'}: ${tool ? `${tool} ` : ''}${text.en.review.rules[rule](detail ?? '')}`,
        ),
        limits: text.en.review.limits,
      }
    },
  },
  {
    name: 'get_contact',
    readOnly: true,
    sample: '',
    description:
      'Get the link to contact Moncef AOUDIA about MCP servers, AI agents, architecture or a tech lead role.',
    properties: {},
    run: async () => ({ contact: (await siteIndex()).contact }),
  },
]
