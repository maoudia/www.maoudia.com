import { readFileSync } from 'node:fs'

/** The interactive MCP example, written out for agents. */
function demoMarkdown(lang: Lang) {
  const { request, task, api } = pageText[lang].mcp
  const sides = [task, api].map(({ tab, tools, calls, sum }) => {
    const steps = calls.map(
      ({ tool, input, result, ask }, i) => `${i + 1}. \`${tool}(${input})\`: ${result}${ask ? ` ${ask}` : ''}`,
    )
    return `**${tab}** (${tools.map((tool) => `\`${tool}\``).join(', ')})\n\n${steps.join('\n')}\n\n${sum}`
  })
  return [`> ${request}`, ...sides].join('\n\n')
}

/** The plain version of each `::component` of the pages. */
const renderers: Record<string, (lang: Lang, part: string) => string> = {
  'mcp-demo': demoMarkdown,
  'method-levels': methodMarkdown,
  'value-cycle': cycleMarkdown,
  'team-shapes': teamsMarkdown,
  'spec-line': specMarkdown,
  'work-page': workMarkdown,
  'star-map': (lang) => starsMarkdown(JSON.parse(readFileSync('public/stars.json', 'utf8')), lang),
  'radar-list': radarMarkdown,
  'connect-agent': clientsMarkdown,
  'education-list': educationMarkdown,
  'language-list': languagesMarkdown,
  'gear-desk': gearMarkdown,
  'machine-list': machinesMarkdown,
  'app-shelf': appsMarkdown,
  'brand-kit': (lang, part) => brandMarkdown(part as BrandPart, lang),
  'project-list': projectsMarkdown,
  'cert-list': certsMarkdown,
  'book-list': booksMarkdown,
}
/** What only makes sense with a screen. */
const INTERACTIVE =
  /^::(?:tool-review|review-demo|made-to-measure|look-try|quantum-clock|agent-trap|role-match|agent-team)\n::\n+/gm

function cardMarkdown(meta: string, body: string) {
  const get = (key: string) => meta.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm'))?.[1]
  const title = get('to') ? `[${get('title')}](${get('to')})` : get('title')
  return `- ${title}: ${body.trim()}`
}

/** Markdown without the site's own component syntax: cards become a list, notes become quotes. */
export function plainMarkdown(raw: string, lang: Lang) {
  return raw
    .replace(/^---\n[\s\S]*?\n---\n+/, '')
    .replace(/:::card\n---\n([\s\S]*?)\n---\n([\s\S]*?)\n:::(?!:)/g, (_, meta: string, body: string) =>
      cardMarkdown(meta, body),
    )
    .replace(
      /^::([\w-]+)(?:\{part="(\w+)"\})?\n::$/gm,
      (block, name: string, part: string) => renderers[name]?.(lang, part) ?? block,
    )
    .replace(/^::code-steps\n([\s\S]*?)\n::$/gm, '$1')
    .replace(/^(#{2,4} .*?) \{#[\w-]+\}$/gm, '$1')
    .replace(INTERACTIVE, '')
    .replace(
      /^::(note|tip|warning|caution)\n([\s\S]*?)\n::$/gm,
      (_, kind: string, body: string) => `> **${kind}**\n${body.trim().replace(/^/gm, '> ')}`,
    )
    .replace(/^::::(card-group)?\n/gm, '')
    .trim()
}
