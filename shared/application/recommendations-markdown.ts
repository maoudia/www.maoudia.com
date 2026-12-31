import { recommendations, recommendationsSource } from '../content/recommendations.ts'
import type { Lang } from '../kernel/site.ts'

/** For the agents: the same words, with who wrote them and where they are published. */
export const recommendationsMarkdown = (lang: Lang) =>
  [
    ...recommendations.map(({ name, role, date, link, text, code }) => {
      const quote = code ? `\`\`\`yaml\n${text}\n\`\`\`` : text.replaceAll(/^/gm, '> ')
      return `## ${name}\n\n${role}. ${link[lang]}, ${date}.\n\n${quote}`
    }),
    `LinkedIn: ${recommendationsSource}`,
  ].join('\n\n')
