import { sinceOf } from '../domain/match.ts'
import { buildMind, LOBES, type Lobe, type MindRole, type Neuron } from '../domain/mind.ts'
import { pageText } from '../content/page-text.ts'
import type { Lang } from '../kernel/site.ts'
import { text } from '../content/text.ts'

function roleLine({ title, company, brings }: MindRole, strength: string) {
  const proof = brings.find(({ name }) => name === strength)?.proof
  return `${title}, ${company}${proof ? `. ${proof}` : ''}`
}

function neuronLine({ name, kind, roles }: Neuron, career: MindRole[], lang: Lang) {
  const used = roles.map((i) => career[i]!)
  const since = kind === 'skill' ? ` (${text[lang].match.since(sinceOf(name, used))})` : ''
  return `- **${name}**${since}: ${used.map((role) => roleLine(role, name)).join('; ')}`
}

/** The skills page, written out for agents: each lobe, and the roles that prove what is in it. */
export function mindMarkdown(roles: MindRole[], lang: Lang) {
  const { lobes, source } = pageText[lang].mind
  const { neurons } = buildMind(roles)
  const lobeText = (lobe: Lobe) =>
    neurons
      .filter((one) => one.lobe === lobe && one.kind !== 'role')
      .map((one) => neuronLine(one, roles, lang))
      .join('\n')
  return [...LOBES.map((lobe) => `## ${lobes[lobe]}\n\n${lobeText(lobe)}`), source].join('\n\n')
}
