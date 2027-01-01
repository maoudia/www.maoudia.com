import { method } from '../content/method-text.ts'
import { text } from '../content/text.ts'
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

/** The wheel of an article: each step, before and with agents. */
export function cycleMarkdown(lang: Lang) {
  const { person, agent, gain, list } = text[lang].strengths
  return list
    .map(
      (one) =>
        `**${one.step} (${one.name})**\n\n- ${person}: ${one.text}\n- ${agent}: ${one.agent}\n- ${gain}: ${one.gain}`,
    )
    .join('\n\n')
}

/** The teams people know, in the three ways of working, and what the choice depends on. */
export function teamsMarkdown(lang: Lang) {
  const { list, depends, dependsTitle } = text[lang].strengths.shapes
  const { levels } = method[lang]
  const teams = list.map(
    (team) => `**${team.name}**\n\n${LEVELS.map((level) => `- ${levels[level].name}: ${team[level]}`).join('\n')}`,
  )
  return [...teams, `${dependsTitle}:\n\n${depends.map((one) => `- ${one.name}: ${one.text}`).join('\n')}`].join('\n\n')
}

/** One real rule of RetroBoard, from its sentence to the feature. */
export function specMarkdown(lang: Lang) {
  const { title, steps, rule } = text[lang].spec
  const [name, sentence, scenario, when, action, then, result] = rule
  const line = steps.map((step, i) => `${i + 1}. ${step.name} (${step.time}): ${step.text}`)
  return `**${title}**\n\n> ${name}. ${sentence}\n> ${scenario}. ${when} ${action}, ${then} ${result}.\n\n${line.join('\n')}`
}
