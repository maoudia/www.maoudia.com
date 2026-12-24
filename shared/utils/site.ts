export const site = {
  url: 'https://www.maoudia.com',
  // Set this to show an email link. Contact links use LinkedIn while it is empty.
  email: '',
  github: 'https://github.com/aoudiamoncef',
  linkedin: 'https://www.linkedin.com/in/moncef-aoudia-7723b311b',
  profiles: ['https://stackoverflow.com/users/8126192/moncef-aoudia', 'https://gitlab.com/aoudiamoncef', 'https://dev.to/aoudiamoncef', 'https://medium.com/@aoudiamoncef'],
}
export const contact = site.email ? `mailto:${site.email}` : site.linkedin

export type Lang = 'en' | 'fr'
export const langOf = (path: string): Lang => /^\/fr(\/|$)/.test(path) ? 'fr' : 'en'
/** Where the Markdown version of a page lives: /blog/x/ is at /raw/blog/x.md. The home page has llms.txt. */
export const rawOf = (path: string) => {
  const clean = path.replace(/\/+$/, '')
  return clean === '' || clean === '/fr' ? '/llms.txt' : `/raw${clean}.md`
}
export const tagSlug = (tag: string) => tag.toLowerCase().replace(/\s+/g, '-')
