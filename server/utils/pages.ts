import { readFileSync } from 'node:fs'
import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'

/** The interactive MCP example, written out for agents. */
const demo = (lang: Lang) => {
  const { mcp } = pageText[lang]
  return [
    `> ${mcp.request}`,
    ...[mcp.task, mcp.api].map(
      ({ tab, tools, calls, sum }) =>
        `**${tab}** (${tools.map((tool) => `\`${tool}\``).join(', ')})\n\n${calls.map(({ tool, input, result, ask }, i) => `${i + 1}. \`${tool}(${input})\`: ${result}${ask ? ` ${ask}` : ''}`).join('\n')}\n\n${sum}`,
    ),
  ].join('\n\n')
}

/** Markdown without the site's own component syntax: cards become a list, notes become quotes. */
export function plainMarkdown(raw: string, lang: Lang) {
  return raw
    .replace(/^---\n[\s\S]*?\n---\n+/, '')
    .replace(/:::card\n---\n([\s\S]*?)\n---\n([\s\S]*?)\n:::(?!:)/g, (_, meta: string, body: string) => {
      const get = (key: string) => meta.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm'))?.[1]
      return `- ${get('to') ? `[${get('title')}](${get('to')})` : get('title')}: ${body.trim()}`
    })
    .replace(/^::mcp-demo\n::$/gm, () => demo(lang))
    .replace(/^::method-levels\n::$/gm, () => methodMarkdown(lang))
    .replace(/^::work-page\n::$/gm, () => workMarkdown(lang))
    .replace(/^::star-map\n::$/gm, () => starsMarkdown(JSON.parse(readFileSync('public/stars.json', 'utf8')), lang))
    .replace(/^::radar-list\n::$/gm, () => radarMarkdown(lang))
    .replace(/^::connect-agent\n::$/gm, () => clientsMarkdown(lang))
    .replace(/^::education-list\n::$/gm, () => educationMarkdown(lang))
    .replace(/^::language-list\n::$/gm, () => languagesMarkdown(lang))
    .replace(/^::gear-desk\n::$/gm, () => gearMarkdown(lang))
    .replace(/^::machine-list\n::$/gm, () => machinesMarkdown(lang))
    .replace(/^::app-shelf\n::$/gm, () => appsMarkdown(lang))
    .replace(/^::brand-kit\{part="(\w+)"\}\n::$/gm, (_, part: BrandPart) => brandMarkdown(part, lang))
    .replace(/^::project-list\n::$/gm, () => projectsMarkdown(lang))
    .replace(/^::cert-list\n::$/gm, certsMarkdown)
    .replace(/^::book-list\n::$/gm, () => booksMarkdown(lang))
    .replace(/^::code-steps\n([\s\S]*?)\n::$/gm, '$1')
    .replace(/^(#{2,4} .*?) \{#[\w-]+\}$/gm, '$1')
    .replace(/^::(?:tool-review|review-demo|quantum-clock|agent-trap|role-match|agent-team)\n::\n+/gm, '')
    .replace(
      /^::(note|tip|warning|caution)\n([\s\S]*?)\n::$/gm,
      (_, kind: string, body: string) => `> **${kind}**\n${body.trim().replace(/^/gm, '> ')}`,
    )
    .replace(/^::::(card-group)?\n/gm, '')
    .trim()
}

export const roleSlug = (path: string) => path.split('/').pop()!

export async function allRoles(event: H3Event): Promise<(MindRole & { body: string })[]> {
  const rows = await queryCollection(event, 'journey')
    .order('stem', 'ASC')
    .select('path', 'title', 'company', 'start', 'end', 'stack', 'summary', 'brings', 'rawbody')
    .all()
  return rows.map(({ path, rawbody, end, ...role }) => {
    const lang = path.startsWith('/journey/fr') ? 'fr' : 'en'
    return {
      ...role,
      end: end ?? undefined,
      lang,
      url: `${site.url}${lang === 'fr' ? '/fr' : ''}/experience/#${roleSlug(path)}`,
      body: plainMarkdown(rawbody, lang),
    }
  })
}

export async function allPages(event: H3Event) {
  const roles = await allRoles(event)
  const career = (lang: Lang) =>
    roles
      .filter((role) => role.lang === lang)
      .reverse()
      .map(
        (role) =>
          `### ${role.title}, ${role.company}\n\n${period(role, lang)}\n\n${role.summary}\n\n${role.body}\n\nStack: ${role.stack.join(', ')}`,
      )
      .join('\n\n')
  const mind = (lang: Lang) =>
    mindMarkdown(
      roles.filter((role) => role.lang === lang),
      lang,
    )
  const rows = await queryCollection(event, 'content')
    .select('path', 'title', 'description', 'date', 'updated', 'tags', 'translation', 'rawbody')
    .all()
  return rows
    .map(({ rawbody, ...page }) => ({
      ...page,
      url: `${site.url}${page.path}/`,
      lang: langOf(page.path),
      markdown: plainMarkdown(rawbody, langOf(page.path))
        .replace(/^::journey-roles\n::$/m, () => career(langOf(page.path)))
        .replace(/^::mind-graph\n::$/m, () => mind(langOf(page.path))),
    }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.path.localeCompare(b.path))
}

export const xml = (value: string) => value.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`)

export async function feed(event: H3Event, lang: Lang, tag?: string) {
  const items = (await allPages(event)).filter(
    (page) => page.date && page.lang === lang && (!tag || page.tags?.some((one) => tagSlug(one) === tag)),
  )
  const home = `${site.url}${lang === 'fr' ? '/fr/' : '/'}${tag ? `tags/${tag}/` : ''}`
  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Moncef AOUDIA</title><link>${home}</link><description>${xml(text[lang].blogText)}</description><language>${lang}</language>
<atom:link href="${home}index.xml" rel="self" type="application/rss+xml"/>
${items.map((page) => `<item><title>${xml(page.title)}</title><link>${page.url}</link>${(page.tags ?? []).map((one) => `<category>${xml(one)}</category>`).join('')}<guid isPermaLink="true">${page.url}</guid><pubDate>${new Date(page.date!).toUTCString()}</pubDate><description>${xml(page.description)}</description></item>`).join('\n')}
</channel></rss>`
}

/** The articles with their whole text, for agents and readers that prefer JSON: https://www.jsonfeed.org/version/1.1/ */
export async function jsonFeed(event: H3Event, lang: Lang) {
  const home = `${site.url}${lang === 'fr' ? '/fr/' : '/'}`
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'Moncef AOUDIA',
    home_page_url: home,
    feed_url: `${home}feed.json`,
    description: text[lang].blogText,
    language: lang,
    authors: [{ name: 'Moncef AOUDIA', url: site.url }],
    items: (await allPages(event))
      .filter((page) => page.date && page.lang === lang)
      .map((page) => ({
        id: page.url,
        url: page.url,
        title: page.title,
        summary: page.description,
        content_text: page.markdown,
        date_published: `${page.date}T00:00:00Z`,
        ...(page.updated && { date_modified: `${page.updated}T00:00:00Z` }),
        tags: page.tags,
      })),
  }
}
