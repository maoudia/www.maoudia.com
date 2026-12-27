import { sinceOf } from './match.ts'
import { buildMind, LOBES, type MindRole } from './mind.ts'
import { pageText } from './page-text.ts'
import type { Lang } from './site.ts'
import { text } from './text.ts'

export function mindMarkdown(roles: MindRole[], lang: Lang) {
  const { neurons } = buildMind(roles)
  return `${LOBES.map(
    (lobe) =>
      `## ${pageText[lang].mind.lobes[lobe]}\n\n${neurons
        .filter((one) => one.lobe === lobe && one.kind !== 'role')
        .map((one) => {
          const used = one.roles.map((i) => roles[i]!)
          return `- **${one.name}**${one.kind === 'skill' ? ` (${text[lang].match.since(sinceOf(one.name, used))})` : ''}: ${used
            .map((role) => {
              const proof = role.brings.find(({ name }) => name === one.name)?.proof
              return `${role.title}, ${role.company}${proof ? `. ${proof}` : ''}`
            })
            .join('; ')}`
        })
        .join('\n')}`,
  ).join('\n\n')}\n\n${pageText[lang].mind.source}`
}
