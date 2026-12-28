import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'

type WrittenRole = MindRole & { body: string }

export const roleSlug = (path: string) => path.split('/').pop()!

export async function allRoles(event: H3Event): Promise<WrittenRole[]> {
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

const roleMarkdown = (role: WrittenRole, lang: Lang) =>
  `### ${role.title}, ${role.company}\n\n${period(role, lang)}\n\n${role.summary}\n\n${role.body}\n\nStack: ${role.stack.join(', ')}`
const careerMarkdown = (roles: WrittenRole[], lang: Lang) =>
  roles
    .toReversed()
    .map((role) => roleMarkdown(role, lang))
    .join('\n\n')

export async function allPages(event: H3Event) {
  const roles = await allRoles(event)
  const rows = await queryCollection(event, 'content')
    .select('path', 'title', 'description', 'date', 'updated', 'tags', 'translation', 'rawbody')
    .all()
  return rows
    .map(({ rawbody, ...page }) => {
      const lang = langOf(page.path)
      const own = roles.filter((role) => role.lang === lang)
      return {
        ...page,
        url: `${site.url}${page.path}/`,
        lang,
        markdown: plainMarkdown(rawbody, lang)
          .replace(/^::journey-roles\n::$/m, () => careerMarkdown(own, lang))
          .replace(/^::mind-graph\n::$/m, () => mindMarkdown(own, lang))
          .replace(/^::recommendation-list\n::$/m, () => recommendationsMarkdown(lang)),
      }
    })
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.path.localeCompare(b.path))
}
