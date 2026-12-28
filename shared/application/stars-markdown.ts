import { starSubjects, starThemes, type ThemeId } from '../domain/star-themes.ts'
import { shelvesOf, type Star, type Stars } from '../domain/stars.ts'
import type { Lang } from '../kernel/site.ts'

const KNOWN = 4
const intro = {
  en: ({ date, from }: Stars) =>
    `Full list: https://www.maoudia.com/stars.json (${date}), from ${from}. The best known projects of each subject:`,
  fr: ({ date, from }: Stars) =>
    `Liste complète : https://www.maoudia.com/stars.json (${date}), depuis ${from}. Les projets les plus connus, par sujet :`,
}
const bestKnown = (own: Star[]) =>
  own
    .toSorted((a, b) => b[3] - a[3])
    .slice(0, KNOWN)
    .map(([name]) => `[${name}](https://github.com/${name})`)
    .join(', ')

/** For the agents: the shelves, and the best known names of each. The descriptions belong to their authors, so they stay in the JSON. */
export function starsMarkdown(stars: Stars, lang: Lang) {
  const shelves = shelvesOf(stars)
  const subjectsOf = (theme: ThemeId) =>
    starSubjects
      .filter((subject) => subject.theme === theme)
      .map((subject) => ({ name: subject[lang], own: stars.list.filter((star) => shelves[star[5]] === subject) }))
      .filter(({ own }) => own.length)
      .map(({ name, own }) => `- ${name} (${own.length}): ${bestKnown(own)}`)
      .join('\n')
  const themes = (Object.keys(starThemes) as ThemeId[]).map(
    (theme) => `**${starThemes[theme][lang]}**\n\n${subjectsOf(theme)}`,
  )
  return [intro[lang](stars), ...themes].join('\n\n')
}
