import { method } from '../content/method-text.ts'
import { LEVELS, whoDoes, type Level } from '../domain/method.ts'
import type { Lang } from '../kernel/site.ts'

/** The guide, written out for agents. */
export function methodMarkdown(lang: Lang) {
  const { levels, steps, who } = method[lang]
  const lifecycle = (level: Level) =>
    whoDoes(level)
      .map((actor, i) => `- ${steps[i]}: ${who[actor]}`)
      .join('\n')
  return LEVELS.map((level) => {
    const { name, short, text } = levels[level]
    return `**${name}** (${short}). ${text}\n\n${lifecycle(level)}`
  }).join('\n\n')
}
