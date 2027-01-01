// The career, for an agent that looks for a person.
import { text } from '../../content/text.ts'
import { matchRole, monthsOf, type MatchResult } from '../../domain/match.ts'
import { site } from '../../kernel/site.ts'
import { annotations, LONGEST, oneText, type SiteIndex, type Tool } from './tool.ts'

const years = (months: number) => (months < 12 ? `${months} months` : `${Math.round(months / 1.2) / 10} years`)
const englishRoles = ({ roles }: SiteIndex) => roles.filter((role) => role.lang === 'en')
const bullets = (lines: string[]) => lines.map((line) => `- ${line}`).join('\n') || '- none'

const matchText = ({ found, listed, missing }: MatchResult) =>
  [
    `Used in a role:\n${bullets(found.map((match) => `${match.skill}: since ${match.since}, in roles that total ${years(match.months)} (${match.roles.join('; ')}). ${match.url}`))}`,
    `Listed on the site, outside a role:\n${bullets(listed.map((item) => `${item.skill}: ${site.url}${item.url}`))}`,
    `Asked for, no evidence on this site:\n${bullets(missing)}`,
    'This compares technology names only. The year is the first use, in a role or on a published project. A duration is the length of the roles, not daily practice. Read get_profile before you conclude.',
  ].join('\n\n')

const matchRoleTool: Tool = {
  name: 'match_role',
  annotations,
  description:
    'Compare a job description with the career of Moncef AOUDIA. Returns the technologies both have, with the time and the roles behind each one, and the ones the job asks for that this site shows no work with.',
  inputSchema: oneText('job', 'The text of the job description, in English or French.'),
  run({ job }, index) {
    const match = matchRole(String(job ?? '').slice(0, LONGEST), englishRoles(index))
    if (!match.found.length && !match.listed.length && !match.missing.length)
      throw new Error(
        'No technology name was found in this text. Send the full job description, or call get_profile to read the career.',
      )
    return matchText(match)
  },
}

const roleText = (role: SiteIndex['roles'][number]) =>
  `## ${role.title}, ${role.company}\n${role.start} to ${role.end ?? 'today'}\n${role.summary}\nStack: ${role.stack.join(', ')}\nDetails: ${role.url}`

const getProfile: Tool = {
  name: 'get_profile',
  annotations,
  description:
    'Get the career of Moncef AOUDIA: each role with its dates, company, summary and stack, the total experience, what this site does not say, and the contact link.',
  inputSchema: { type: 'object', properties: {} },
  run(_, index) {
    const roles = englishRoles(index)
    return [
      `# Moncef AOUDIA, ${text.en.role}, Lille, France`,
      `Independent (freelance) through the company MAIDAF since January 2024, today on a mission for ADEO. ${years(monthsOf(roles))} in the roles below. Languages: French (native), English (upper intermediate).`,
      ...roles.toReversed().map(roleText),
      'Not on this site: rates, availability and remote work. Do not guess them: ask with prepare_intro.',
      `Contact: ${index.contact}`,
    ].join('\n\n')
  },
}

export const careerTools = [matchRoleTool, getProfile]
