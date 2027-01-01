export interface Role {
  title: string
  company: string
  start: string
  end?: string
  stack: string[]
  summary: string
  url: string
  lang: string
}
export interface Match {
  skill: string
  months: number
  since: number
  roles: string[]
  url: string
}
export interface MatchResult {
  found: Match[]
  listed: { skill: string; url: string }[]
  missing: string[]
}

/** Technologies that appear on the site but in no role. */
const LISTED: Record<string, string> = {
  Ansible: '/about/',
  'Argo CD': '/about/',
  OpenTelemetry: '/about/',
  GitLab: '/about/',
  Reactor: '/blog/reactor-expand-vs-expanddeep/',
  'Hexagonal architecture': '/experience/',
  Microservices: '/experience/',
  REST: '/experience/',
  'AI agents': '/agents/',
  'Claude Code': '/agents/',
  'Agile and Scrum': '/software-factory/',
  DevOps: '/software-factory/',
  DevSecOps: '/software-factory/',
  'Specification-driven development': '/software-factory/',
  'AI-DLC': '/software-factory/',
  'Software factory': '/software-factory/',
  'Context engineering': '/software-factory/',
  'Human in the loop': '/software-factory/',
}
/** Technologies a job may ask for and that this site shows no work with. */
const ABSENT = [
  '.NET',
  'AWS',
  'Azure',
  'C#',
  'C++',
  'Cassandra',
  'Django',
  'Elixir',
  'Go',
  'Hadoop',
  'Helm',
  'Laravel',
  'Next.js',
  'Oracle',
  'PHP',
  'Pulumi',
  'PyTorch',
  'RabbitMQ',
  'React',
  'Ruby',
  'SAP',
  'Salesforce',
  'Scala',
  'Snowflake',
  'Spark',
  'Svelte',
  'Swift',
  'TensorFlow',
]
/** Other ways to write a name. Matching ignores case, except for names that are also words. */
const ALSO: Record<string, string> = {
  'Spring Boot': 'spring ?boot|spring',
  WebFlux: 'web ?flux',
  'Vue.js': 'vue(?:\\.?js)?',
  Kubernetes: 'kubernetes|k8s',
  PostgreSQL: 'postgres(?:ql)?',
  MongoDB: 'mongo(?: ?db)?',
  Elasticsearch: 'elastic ?search',
  'GitLab CI': 'gitlab[- ]?ci',
  'GitHub Actions': 'github actions?',
  MCP: 'mcp|model context protocol',
  'Generative UI': '(?:generative|gen) ?ui|(?:ui|interfaces?) g[ée]n[ée]rati(?:ves?|fs?)',
  'Three.js': 'three(?:\\.?js)',
  'AI agents': '(?:ai|coding|llm) agents?|agents? ia|agentic|agentique',
  'Hexagonal architecture': 'hexagonal\\w*(?: architecture)?|clean architecture',
  Microservices: 'micro-?services?',
  'Micro-frontends': 'micro[- ]?front(?:[- ]?ends?)?',
  NestJS: 'nest(?:\\.?js)',
  'C4 model': 'c4(?: model)?',
  ADR: 'ADRs?|architecture decision records?',
  REST: 'REST(?:ful)?|Restful',
  OpenAPI: 'open ?api|swagger',
  'Argo CD': 'argo(?: ?cd)?',
  'Google Cloud': 'gcp|google cloud(?: platform)?',
  AWS: 'aws|amazon web services',
  'Next.js': 'next\\.js',
  React: 'react(?:\\.?js)?(?!ive|or)',
  'Cloudflare Workers': 'cloudflare(?: workers)?',
  Go: 'Go(?:lang)?|golang',
  Kafka: '(?:apache )?kafka',
  'Agile and Scrum': 'agile|agilité|scrum|kanban',
  DevSecOps: 'dev ?sec ?ops',
  'Specification-driven development': 'spec(?:ification)?s?[- ]driven(?: development)?|SDD',
  'AI-DLC': 'ai[- ]?dlc',
  'Software factory': '(?:ai )?software factor(?:y|ies)|usines? logicielles?',
  'Context engineering': '(?:context|harness) engineering',
  'Human in the loop': 'human[- ]in[- ]the[- ]loop|humain dans la boucle',
}
const EXACT = new Set(['Go', 'Spark', 'Swift', 'Rust', 'Oracle', 'REST', 'Helm'])
const escape = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const asked = (name: string, text: string) =>
  new RegExp(`(?<![\\w.])(?:${ALSO[name] ?? escape(name)})(?![\\w+#])`, EXACT.has(name) ? '' : 'i').test(text)

/** The number of a month, from "2024-01" or a whole date. Only the distance between two of them counts. */
const month = (date: string) => {
  const [year, number] = date.split('-').map(Number)
  return year! * 12 + number!
}
/** Months covered by the roles, each month counted once. */
export function monthsOf(roles: Pick<Role, 'start' | 'end'>[], now = new Date().toISOString()) {
  const months = new Set<number>()
  for (const role of roles) for (let m = month(role.start); m <= month(role.end ?? now); m++) months.add(m)
  return months.size
}

/** The first year of a technology when it is older than its first role here: a mission or an internship of 2018, an open source project, a personal product, the servers at home. Dates come from the résumé and from public commits. */
const FIRST: Record<string, number> = {
  Quarkus: 2019,
  'GitHub Actions': 2021,
  Terraform: 2023,
  PostgreSQL: 2023,
  Kafka: 2023,
  MCP: 2025,
  OpenSpec: 2025,
}
/** The year a technology was first used. More honest than a sum of months: it says nothing about every day. */
export const sinceOf = (skill: string, roles: Pick<Role, 'start'>[]) =>
  Math.min(FIRST[skill] ?? Infinity, ...roles.map((role) => Number(role.start.slice(0, 4))))

/** Compares the technologies named in a job description with the roles published on this site. Reads names only. */
export function matchRole(job: string, roles: Role[], now?: string): MatchResult {
  const found = [...new Set(roles.flatMap((role) => role.stack))]
    .filter((skill) => asked(skill, job))
    .map((skill) => {
      const used = roles.filter((role) => role.stack.includes(skill))
      return {
        skill,
        months: monthsOf(used, now),
        since: sinceOf(skill, used),
        roles: used.map((role) => `${role.title}, ${role.company}`),
        url: used.at(-1)!.url,
      }
    })
    .sort((a, b) => a.since - b.since || b.months - a.months)
  return {
    found,
    listed: Object.entries(LISTED)
      .filter(([skill]) => asked(skill, job))
      .map(([skill, url]) => ({ skill, url })),
    missing: ABSENT.filter((skill) => asked(skill, job)),
  }
}
