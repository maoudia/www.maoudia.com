interface Address {
  loc: string
  /** The same page in the other language. */
  other?: string
  mod?: string
}

function entry({ loc, other, mod }: Address) {
  const languages = (other ? [loc, other] : []).map(
    (path) => `<xhtml:link rel="alternate" hreflang="${langOf(path)}" href="${site.url}${path}"/>`,
  )
  return `<url><loc>${site.url}${loc}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}${languages.join('')}</url>`
}

export default defineEventHandler(async (event) => {
  const pages = await allPages(event)
  const urls: Address[] = [
    { loc: '/', other: '/fr/' },
    { loc: '/fr/', other: '/' },
    { loc: '/blog/', other: '/fr/blog/' },
    { loc: '/fr/blog/', other: '/blog/' },
    { loc: '/hello/', other: '/fr/hello/' },
    { loc: '/fr/hello/', other: '/hello/' },
    { loc: '/library/', other: '/fr/library/' },
    { loc: '/fr/library/', other: '/library/' },
    ...pages.map((page) => ({ loc: `${page.path}/`, other: page.translation, mod: page.updated })),
  ]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(entry).join('\n')}
</urlset>`
})
