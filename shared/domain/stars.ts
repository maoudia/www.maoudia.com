// What Moncef AOUDIA follows on GitHub. The list is public/stars.json, written by scripts/stars.mjs and refreshed every week.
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

type Shelf = ReturnType<typeof shelvesOf>[number]
const onShelf = (shelf: Shelf, { theme, subject }: StarFilter) =>
  (!theme || shelf.theme === theme) && (!subject || shelf.id === subject)
/** A small gem is still alive, and few people know it. */
const isGem = ([, , , count, , , archived]: Star) => count < 1000 && !archived
const passes = (star: Star, { language, year, least = 0, alive, order }: StarFilter) => {
  const [, , code, count, month, , archived] = star
  if (language !== undefined && code !== language) return false
  if (year !== undefined && Math.floor(month / 100) !== year) return false
  if (count < least || (alive && archived)) return false
  return order !== 'gems' || isGem(star)
}

/** The places of the projects that match. Every word has to be somewhere: name, description, topics, language, theme or subject, in both languages. */
export function findStars(stars: Stars, filter: StarFilter) {
  const { list, languages } = stars
  const words = plain(filter.words ?? '')
    .split(/\s+/)
    .filter(Boolean)
  const shelves = shelvesOf(stars).map((shelf) => ({
    ...shelf,
    text: `${shelf.en} ${shelf.fr} ${starThemes[shelf.theme].en} ${starThemes[shelf.theme].fr}`,
  }))
  const found = list.flatMap((star, i) => {
    const [name, description, code, , , kind, , topics] = star
    const shelf = shelves[kind]!
    if (!onShelf(shelf, filter) || !passes(star, filter)) return []
    if (!words.length) return [i]
    const text = plain(`${name} ${description} ${topics} ${languages[code]} ${shelf.text}`)
    return words.every((word) => text.includes(word)) ? [i] : []
  })
  if (filter.order === 'top') return found.sort((a, b) => list[b]![3] - list[a]![3])
  if (!words.length) return found
  // A name that starts with the words comes first.
  const first = (i: number) => Number(plain(list[i]![0].split('/')[1]!).startsWith(words[0]!))
  return found.sort((a, b) => first(b) - first(a) || a - b)
}
