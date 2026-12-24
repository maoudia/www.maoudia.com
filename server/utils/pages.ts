import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'

/** Markdown without the site's own component syntax: cards become a list, notes become quotes. */
export function plainMarkdown(raw: string) {
  return raw
    .replace(/^---\n[\s\S]*?\n---\n+/, '')
    .replace(/:::card\n---\n([\s\S]*?)\n---\n([\s\S]*?)\n:::(?!:)/g, (_, meta: string, body: string) => {
      const get = (key: string) => meta.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm'))?.[1]
      return `- ${get('to') ? `[${get('title')}](${get('to')})` : get('title')}: ${body.trim()}`
    })
    .replace(/^::(note|tip|warning|caution)\n([\s\S]*?)\n::$/gm, (_, kind: string, body: string) => `> **${kind}**\n${body.trim().replace(/^/gm, '> ')}`)
    .replace(/^::::(card-group)?\n/gm, '')
    .trim()
}

export async function allPages(event: H3Event) {
  const rows = await queryCollection(event, 'content').select('path', 'title', 'description', 'date', 'updated', 'tags', 'translation', 'rawbody').all()
  return rows
    .map(({ rawbody, ...page }) => ({ ...page, url: `${site.url}${page.path}/`, lang: langOf(page.path), markdown: plainMarkdown(rawbody) }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.path.localeCompare(b.path))
}

export const xml = (value: string) => value.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`)

export async function feed(event: H3Event, lang: 'en' | 'fr') {
  const items = (await allPages(event)).filter((page) => page.date && page.lang === lang)
  const home = `${site.url}${lang === 'fr' ? '/fr/' : '/'}`
  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Moncef Aoudia</title><link>${home}</link><description>${xml(text[lang].blogText)}</description><language>${lang}</language>
<atom:link href="${home}index.xml" rel="self" type="application/rss+xml"/>
${items.map((page) => `<item><title>${xml(page.title)}</title><link>${page.url}</link><guid isPermaLink="true">${page.url}</guid><pubDate>${new Date(page.date!).toUTCString()}</pubDate><description>${xml(page.description)}</description></item>`).join('\n')}
</channel></rss>`
}
