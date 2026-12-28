// What the wall of stars counts: themes, subjects, languages and years.
import { shelvesOf, type Star, type Stars } from '../../shared/domain/stars.ts'
import { starThemes, type ThemeId } from '../../shared/domain/star-themes.ts'

const themeIds = Object.keys(starThemes) as ThemeId[]
const tally = <Key>(keys: Key[]) => {
  const sums = new Map<Key, number>()
  for (const key of keys) sums.set(key, (sums.get(key) ?? 0) + 1)
  return sums
}

/** Each theme with its weight, and the three projects everybody knows. */
export function countThemes(stars: Stars) {
  const shelves = shelvesOf(stars)
  const own = new Map<ThemeId, Star[]>(themeIds.map((id) => [id, []]))
  for (const star of stars.list) own.get(shelves[star[5]]!.theme)!.push(star)
  return themeIds.map((id) => {
    const list = own.get(id)!.sort((a, b) => b[3] - a[3])
    const known = list.slice(0, 3).map(([name, , , count]) => ({ name: name.split('/')[1]!, stars: count }))
    return { id, sum: list.length, known }
  })
}
/** How many of these projects each subject has. */
export function countSubjects(stars: Stars, places: number[]) {
  const shelves = shelvesOf(stars)
  return tally(places.map((i) => shelves[stars.list[i]![5]]!.id))
}
/** The languages with more than a few projects, the biggest first. `i` is the number the list uses. */
export function countLanguages({ list, languages }: Stars) {
  const sums = tally(list.map((star) => star[2]))
  return languages
    .map((name, i) => ({ name, i, sum: sums.get(i) ?? 0 }))
    .filter(({ name, sum }) => name && sum > 7)
    .sort((a, b) => b.sum - a.sum)
}
/** `high` is the height of the bar of a year, from 0 to 1. */
export function countYears({ list }: Stars) {
  const sums = tally(list.map((star) => Math.floor(star[4] / 100)))
  const most = Math.max(...sums.values())
  return [...sums].sort(([a], [b]) => a - b).map(([year, sum]) => ({ year, sum, high: sum / most }))
}

/** One colour per theme, all around the wheel, so that it turns with the hue of the site. */
export function themeTone(theme: ThemeId) {
  const turn = Math.round(((themeIds.indexOf(theme) * 360) / themeIds.length) * 5) % 360
  const hue = `calc(${turn} + var(--hue, 0))`
  return { '--top': `oklch(0.77 0.14 ${hue})`, '--low': `oklch(0.52 0.19 ${hue})` }
}
export const shortCount = (value: number, locale: string) =>
  new Intl.NumberFormat(locale, { notation: 'compact' }).format(value)
/** A project as its card shows it. `i` is its place in the list. */
export interface StarCard {
  i: number
  name: string
  owner: string
  title: string
  about: string
  stars: number
  month: number
  archived: number
  shelf: ReturnType<typeof shelvesOf>[number]
  language?: string
}
