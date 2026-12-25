// The career as a network of neurons. Nothing is drawn by hand: a role is a big neuron, each technology and strength it names is a small one. What people bring comes first: value, team, agility.
import { matchRole, monthsOf, type Role } from './match.ts'
import type { Lang } from './site.ts'
import { text } from './text.ts'

export const LOBES = ['value', 'people', 'agile', 'agents', 'code', 'data', 'platform'] as const
export type Lobe = (typeof LOBES)[number]
export type MindRole = Role & { brings: { name: string, lobe: Lobe, proof: string }[] }
export interface Neuron { name: string, kind: 'role' | 'skill' | 'strength', lobe: Lobe, roles: number[], at: [number, number, number] }
export interface Mind { neurons: Neuron[], synapses: [number, number][] }

/** A technology that is not here goes with the platforms. */
const LOBE: Record<string, Lobe> = {}
for (const [lobe, names] of Object.entries({
  code: 'Java|Kotlin|Rust|Python|TypeScript|Spring Boot|WebFlux|Quarkus|Vue.js|Angular|Nuxt|Tonic',
  data: 'GraphQL|Apache Camel|ActiveMQ|Elasticsearch|MongoDB|MySQL|Redis|gRPC|Protobuf|JSON-RPC|RocksDB|Kafka|PostgreSQL|Valkey|Pub/Sub',
  agents: 'MCP|MCP Apps|WebMCP|OpenSpec|OpenCode|GitHub Copilot',
})) for (const name of names.split('|')) LOBE[name] = lobe as Lobe
/** Where each lobe sits: the front of the brain is on the left. */
const HOME: Record<Lobe, [number, number, number]> = { value: [-1, 0.2, 0.15], people: [-0.45, 0.62, 0], agile: [0.35, 0.62, 0.1], agents: [0.05, -0.3, 0.35], code: [-0.7, -0.22, -0.2], data: [0.85, 0.3, -0.2], platform: [0.95, -0.15, 0.1] }
export const BRAIN: [number, number, number] = [1.55, 1.02, 0.95]

export function buildMind(roles: MindRole[]): Mind {
  const neurons: Neuron[] = roles.map((role, i) => ({ name: role.title, kind: 'role', lobe: 'people', roles: [i], at: [-0.85 + 1.7 * i / Math.max(1, roles.length - 1), 0.08 + 0.2 * Math.sin(i * 2.4), 0.25 * Math.cos(i * 2.1)] }))
  const synapses: [number, number][] = roles.slice(1).map((_, i) => [i, i + 1])
  roles.forEach((role, i) => {
    for (const [kind, names] of [['skill', role.stack], ['strength', role.brings]] as const) for (const item of names) {
      const name = typeof item === 'string' ? item : item.name
      let at = neurons.findIndex((one) => one.kind === kind && one.name === name)
      if (at < 0) at = neurons.push({ name, kind, lobe: typeof item === 'string' ? LOBE[name] ?? 'platform' : item.lobe, roles: [], at: [0, 0, 0] }) - 1
      neurons[at]!.roles.push(i); synapses.push([i, at])
    }
  })
  // Each small neuron is pulled by its lobe and its roles, and pushed by the others. Same input, same brain.
  const small = neurons.slice(roles.length)
  small.forEach((one, i) => { const turn = i * 2.39996, y = 1 - 2 * (i + 0.5) / small.length, r = Math.sqrt(1 - y * y); one.at = HOME[one.lobe].map((home, axis) => home + 0.4 * [Math.cos(turn) * r, y, Math.sin(turn) * r][axis]!) as Neuron['at'] })
  for (let step = 0; step < 160; step++) {
    for (const one of small) {
      const move = [0, 0, 0]
      for (let axis = 0; axis < 3; axis++) move[axis]! += (HOME[one.lobe][axis]! - one.at[axis]!) * 0.05 + (one.roles.reduce((sum, i) => sum + neurons[i]!.at[axis]!, 0) / one.roles.length - one.at[axis]!) * 0.012
      for (const other of neurons) {
        if (other === one) continue
        const gap = one.at.map((value, axis) => value - other.at[axis]!), far = Math.hypot(...gap) || 0.01
        if (far < 0.55) for (let axis = 0; axis < 3; axis++) move[axis]! += gap[axis]! / far * (0.55 - far) * 0.09
      }
      one.at = one.at.map((value, axis) => value + move[axis]!) as Neuron['at']
      const out = Math.hypot(...one.at.map((value, axis) => value / (BRAIN[axis]! * 0.86)))
      if (out > 1) one.at = one.at.map((value) => value / out) as Neuron['at']
    }
  }
  return { neurons, synapses }
}

const COMMON = /^(avec|dans|pour|sans|mais|leur|leurs|notre|votre|cette|sont|être|plus|tout|tous|with|from|that|this|they|their|them|have|what|when|which|your|more|into|team|équipe|first|before|about|need|besoin|reliable|fiables?|clear|clairs?)$/
const stems = (value: string) => new Set((value.toLowerCase().match(/\p{L}{4,}/gu) ?? []).filter((word) => !COMMON.test(word)).map((word) => word.replace(/s$/, '').slice(0, 6)))
/** What answers a need: technologies named, strengths and roles that share its words. Reads words, understands nothing more. */
export function recall(need: string, roles: MindRole[]) {
  const words = stems(need), shares = (value: string) => [...stems(value)].some((word) => words.has(word))
  const { found, missing } = matchRole(need, roles)
  return { found, missing, strengths: [...new Set(roles.flatMap((role) => role.brings).filter((one) => shares(`${one.name} ${one.proof}`)).map((one) => one.name))], roles: roles.filter((role) => shares(`${role.title} ${role.summary}`)).map((role) => `${role.title}, ${role.company}`) }
}

export function mindMarkdown(roles: MindRole[], lang: Lang) {
  const t = text[lang], { neurons } = buildMind(roles)
  return `${LOBES.map((lobe) => `## ${t.mind.lobes[lobe]}\n\n${neurons.filter((one) => one.lobe === lobe && one.kind !== 'role').map((one) => { const used = one.roles.map((i) => roles[i]!); return `- **${one.name}** (${t.match.time(monthsOf(used))}): ${used.map((role) => { const proof = role.brings.find(({ name }) => name === one.name)?.proof; return `${role.title}, ${role.company}${proof ? `. ${proof}` : ''}` }).join('; ')}` }).join('\n')}`).join('\n\n')}\n\n${t.mind.source}`
}
