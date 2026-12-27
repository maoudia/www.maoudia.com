// What Moncef AOUDIA follows on GitHub. The list is public/stars.json, written by scripts/stars.mjs and refreshed every week.
import type { Lang } from '../kernel/site.ts'
import { starSubjects, starThemes, type ThemeId } from './star-themes.ts'

/** name, description, language, stars, month (202612), subject, archived, topics */
export type Star = [
  name: string,
  description: string,
  language: number,
  stars: number,
  month: number,
  subject: number,
  archived: number,
  topics: string,
]
export interface Stars {
  date: string
  from: string
  subjects: string[]
  languages: string[]
  list: Star[]
}
export type Order = 'new' | 'top' | 'gems'
export interface StarFilter {
  words?: string
  theme?: ThemeId
  subject?: string
  language?: number
  year?: number
  /** At least this many stars. */ least?: number
  /** Without the archived ones. */ alive?: boolean
  order?: Order
}

export const STAR_STEPS = [1000, 10_000, 50_000]
export const plain = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** The shelves by the number the list gives them. */
export const shelvesOf = ({ subjects }: Pick<Stars, 'subjects'>) =>
  subjects.map((id) => starSubjects.find((one) => one.id === id)!)
/** The places of the projects that match. Every word has to be somewhere: name, description, topics, language, theme or subject, in both languages. */
export function findStars(
  stars: Stars,
  { words = '', theme, subject, language, year, least = 0, alive = false, order = 'new' }: StarFilter,
) {
  const { list, languages } = stars
  const all = plain(words).split(/\s+/).filter(Boolean)
  const shelves = shelvesOf(stars).map((one) => ({
    ...one,
    text: `${one.en} ${one.fr} ${starThemes[one.theme].en} ${starThemes[one.theme].fr}`,
  }))
  const found = list.flatMap(([name, description, code, count, month, kind, archived, topics], i) => {
    const shelf = shelves[kind]!
    if (
      (theme && shelf.theme !== theme) ||
      (subject && shelf.id !== subject) ||
      (language !== undefined && code !== language) ||
      (year !== undefined && Math.floor(month / 100) !== year) ||
      count < least ||
      (alive && archived) ||
      (order === 'gems' && (count >= 1000 || archived))
    )
      return []
    if (!all.length) return [i]
    const text = plain(`${name} ${description} ${topics} ${languages[code]} ${shelf.text}`)
    return all.every((word) => text.includes(word)) ? [i] : []
  })
  if (order === 'top') return found.sort((a, b) => list[b]![3] - list[a]![3])
  // A name that starts with the words comes first.
  return all.length
    ? found.sort(
        (a, b) =>
          Number(plain(list[b]![0].split('/')[1]!).startsWith(all[0]!)) -
            Number(plain(list[a]![0].split('/')[1]!).startsWith(all[0]!)) || a - b,
      )
    : found
}

export const starsText = {
  en: {
    loading: 'Loading…',
    failed: 'The list did not load.',
    onGitHub: 'See it on GitHub',
    search: 'Search',
    hint: 'kafka, terminal rust, mcp…',
    language: 'Language',
    anyLanguage: 'All languages',
    filters: 'Filters',
    size: 'Stars',
    anySize: 'All stars',
    atLeast: (count: string) => `${count}+ stars`,
    year: 'Followed in',
    anyYear: 'Any year',
    alive: 'Not archived',
    order: 'Order',
    orders: { new: 'Latest', top: 'Best known', gems: 'Small gems' },
    gemsNote: 'Projects under 1,000 stars that are still alive.',
    found: (count: number) => (count === 1 ? '1 project' : `${count.toLocaleString('en')} projects`),
    none: 'No project matches.',
    more: 'Show more',
    clear: 'Clear',
    lucky: 'Surprise me',
    years: 'Followed in',
    followed: 'followed in',
    archived: 'archived',
    all: 'All the themes',
    everything: 'Everything',
    themes: 'Themes',
    subjects: 'Subjects',
    another: 'Another one',
    close: 'Close',
    drawn: 'Drawn for you',
    stars: (count: string) => `${count} stars on GitHub`,
    updated: 'List updated on',
    locale: 'en-GB',
  },
  fr: {
    loading: 'Chargement…',
    failed: "La liste ne s'est pas chargée.",
    onGitHub: 'Voir sur GitHub',
    search: 'Chercher',
    hint: 'kafka, terminal rust, mcp…',
    language: 'Langage',
    anyLanguage: 'Tous les langages',
    filters: 'Filtres',
    size: 'Étoiles',
    anySize: 'Toutes étoiles',
    atLeast: (count: string) => `${count}+ étoiles`,
    year: 'Suivi en',
    anyYear: 'Toutes les années',
    alive: 'Sans les archivés',
    order: 'Ordre',
    orders: { new: 'Récents', top: 'Connus', gems: 'Pépites' },
    gemsNote: 'Des projets de moins de 1 000 étoiles, encore actifs.',
    found: (count: number) => (count < 2 ? `${count} projet` : `${count.toLocaleString('fr')} projets`),
    none: 'Aucun projet ne correspond.',
    more: 'En voir plus',
    clear: 'Effacer',
    lucky: 'Surprenez-moi',
    years: 'Suivis en',
    followed: 'suivi en',
    archived: 'archivé',
    all: 'Tous les thèmes',
    everything: 'Tout',
    themes: 'Thèmes',
    subjects: 'Sujets',
    another: 'Un autre',
    close: 'Fermer',
    drawn: 'Tiré pour vous',
    stars: (count: string) => `${count} étoiles sur GitHub`,
    updated: 'Liste mise à jour le',
    locale: 'fr-FR',
  },
}
/** For the agents: the shelves, and the best known names of each. The descriptions belong to their authors, so they stay in the JSON. */
export function starsMarkdown(stars: Stars, lang: Lang) {
  const { date, list, from } = stars
  const shelves = shelvesOf(stars)
  const intro =
    lang === 'fr'
      ? `Liste complète : https://www.maoudia.com/stars.json (${date}), depuis ${from}. Les projets les plus connus, par sujet :`
      : `Full list: https://www.maoudia.com/stars.json (${date}), from ${from}. The best known projects of each subject:`
  const lines = (theme: ThemeId) =>
    starSubjects
      .filter((one) => one.theme === theme)
      .map((one) => {
        const own = list.filter((star) => shelves[star[5]] === one).sort((a, b) => b[3] - a[3])
        return own.length
          ? `- ${one[lang]} (${own.length}): ${own
              .slice(0, 4)
              .map(([name]) => `[${name}](https://github.com/${name})`)
              .join(', ')}`
          : ''
      })
      .filter(Boolean)
      .join('\n')
  return `${intro}\n\n${(Object.keys(starThemes) as ThemeId[]).map((theme) => `**${starThemes[theme][lang]}**\n\n${lines(theme)}`).join('\n\n')}`
}
