export const site = {
  url: 'https://www.maoudia.com',
  // Public by decision of Moncef.
  email: 'mf.aoudia@gmail.com',
  github: 'https://github.com/aoudiamoncef',
  linkedin: 'https://www.linkedin.com/in/moncef-aoudia-7723b311b',
  // The search key is public: it was already in every page of the former site, and it can only search.
  algolia: { app: 'LISTPBXYVO', key: 'bbc1ce51dc8fb4a88eb8bfb3b6949b0e', index: 'prod_maoudia.com' },
  profiles: [
    'https://stackoverflow.com/users/8126192/moncef-aoudia',
    'https://gitlab.com/aoudiamoncef',
    'https://dev.to/aoudiamoncef',
    'https://medium.com/@aoudiamoncef',
  ],
}
export const contact = `mailto:${site.email}`

/** The path of /hello/ with a draft. The draft is behind the #, so it never reaches the server. Encoded twice: the router decodes it once. */
export function helloPath(draft: Record<string, unknown>) {
  const parts = new URLSearchParams()
  for (const key of ['need', 'who', 'success']) {
    const value = String(draft[key] ?? '')
      .trim()
      .slice(0, 600)
    if (value) parts.set(key, value)
  }
  return `${draft.lang === 'fr' ? '/fr' : ''}/hello/#${encodeURIComponent(String(parts))}`
}
export const helloUrl = (draft: Record<string, unknown>) => site.url + helloPath(draft)

/** The path of a page made to measure: the need, and the names of its blocks when someone chose them. Behind the # and encoded twice, like a draft. */
export function madePath({ need, blocks = [], lang }: { need: string; blocks?: string[]; lang: Lang }) {
  const parts = new URLSearchParams({ need: need.trim().slice(0, 600) })
  if (blocks.length) parts.set('blocks', blocks.join(','))
  return `${lang === 'fr' ? '/fr' : ''}/made-to-measure/#${encodeURIComponent(String(parts))}`
}

export type Lang = 'en' | 'fr'
export const langOf = (path: string): Lang => (/^\/fr(\/|$)/.test(path) ? 'fr' : 'en')
/** Where the Markdown version of a page lives: /blog/x/ is at /raw/blog/x.md. The home page has llms.txt. */
export const rawOf = (path: string) => {
  const clean = path.replace(/\/+$/, '')
  return clean === '' || clean === '/fr' ? '/llms.txt' : `/raw${clean}.md`
}
export const tagSlug = (tag: string) => tag.toLowerCase().replace(/[\s/]+/g, '-')

/** "March 2024 – today", in the language of the page. */
export function period({ start, end }: { start: string; end?: string | null }, lang: Lang) {
  const day = (date: string) =>
    new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${date}-01`))
  const today = lang === 'fr' ? "aujourd'hui" : 'today'
  const label = `${day(start)} – ${end ? day(end) : today}`
  return label[0]!.toUpperCase() + label.slice(1)
}
