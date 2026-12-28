import type { H3Event } from 'h3'

type Article = Awaited<ReturnType<typeof allPages>>[number]

const homeOf = (lang: Lang) => `${site.url}${lang === 'fr' ? '/fr/' : '/'}`
const articlesIn = async (event: H3Event, lang: Lang) =>
  (await allPages(event)).filter((page) => page.date && page.lang === lang)

const xml = (value: string) => value.replace(/[<>&"]/g, (mark) => `&#${mark.charCodeAt(0)};`)

function rssItem({ title, url, tags, date, description }: Article) {
  const categories = (tags ?? []).map((tag) => `<category>${xml(tag)}</category>`).join('')
  return `<item><title>${xml(title)}</title><link>${url}</link>${categories}<guid isPermaLink="true">${url}</guid><pubDate>${new Date(date!).toUTCString()}</pubDate><description>${xml(description)}</description></item>`
}

export async function feed(event: H3Event, lang: Lang, tag?: string) {
  const articles = await articlesIn(event, lang)
  const items = tag ? articles.filter(({ tags }) => tags?.some((one) => tagSlug(one) === tag)) : articles
  const home = `${homeOf(lang)}${tag ? `tags/${tag}/` : ''}`
  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Moncef AOUDIA</title><link>${home}</link><description>${xml(text[lang].blogText)}</description><language>${lang}</language>
<atom:link href="${home}index.xml" rel="self" type="application/rss+xml"/>
${items.map(rssItem).join('\n')}
</channel></rss>`
}

/** The articles with their whole text, for agents and readers that prefer JSON: https://www.jsonfeed.org/version/1.1/ */
export async function jsonFeed(event: H3Event, lang: Lang) {
  const home = homeOf(lang)
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'Moncef AOUDIA',
    home_page_url: home,
    feed_url: `${home}feed.json`,
    description: text[lang].blogText,
    language: lang,
    authors: [{ name: 'Moncef AOUDIA', url: site.url }],
    items: (await articlesIn(event, lang)).map((page) => ({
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
