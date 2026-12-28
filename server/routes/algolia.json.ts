import { createHash } from 'node:crypto'

/** A free Algolia record holds 10 kB: a long page becomes several records with the same address. */
const PART = 6000
const wordsOf = (markdown: string) =>
  markdown
    .replace(/```\w*( \[.*?\])?|[*_`#>|]/g, ' ')
    .replace(/\]\([^)]*\)/g, ' ')
    .replace(/[\s[\]]+/g, ' ')
/** The records of the search, with the fields and the identifiers of the former Hugo site: a page updates its own record. */
export default defineEventHandler(async (event) =>
  (await allPages(event)).flatMap(({ title, url, lang, date, tags, description, markdown }) => {
    const parts = `${description} ${wordsOf(markdown)}`.match(new RegExp(`[\\s\\S]{1,${PART}}`, 'g')) ?? ['']
    const id = createHash('md5').update(url).digest('hex')
    return parts.map((content, i) => ({
      objectID: i ? `${id}-${i}` : id,
      url,
      title,
      tags: tags ?? [],
      categories: [],
      author: ['Moncef AOUDIA'],
      type: date ? 'article' : 'page',
      language: lang,
      content,
    }))
  }),
)
