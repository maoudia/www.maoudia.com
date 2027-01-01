// The career as a network of neurons. Nothing is drawn by hand: a role is a big neuron, each technology and strength it names is a small one. What people bring comes first: value, team, agility.
import { matchRole, type Role } from './match.ts'

export const LOBES = ['value', 'people', 'agile', 'agents', 'code', 'data', 'platform'] as const
export type Lobe = (typeof LOBES)[number]
export type MindRole = Role & { brings: { name: string; lobe: Lobe; proof: string }[] }
export interface Neuron {
  name: string
  kind: 'role' | 'skill' | 'strength'
  lobe: Lobe
  roles: number[]
  at: [number, number, number]
}
export interface Mind {
  neurons: Neuron[]
  synapses: [number, number][]
}

/** A technology that is not here goes with the platforms. */
const LOBE: Record<string, Lobe> = {}
for (const [lobe, names] of Object.entries({
  code: 'Java|Kotlin|Rust|Python|TypeScript|Spring Boot|Spring Modulith|WebFlux|Quarkus|Vue.js|NestJS|Micro-frontends|Angular|Nuxt|Three.js|Tonic',
  data: 'GraphQL|OpenAPI|Apache Camel|ActiveMQ|Elasticsearch|MongoDB|MySQL|Redis|gRPC|Protobuf|JSON-RPC|RocksDB|Kafka|PostgreSQL|Valkey|Pub/Sub',
  agile: 'ADR|C4 model',
  agents: 'Generative UI|MCP|MCP Apps|WebMCP|OpenSpec|OpenCode|GitHub Copilot',
}))
  for (const name of names.split('|')) LOBE[name] = lobe as Lobe
/** Where each lobe sits: the front of the brain is on the left. */
const HOME: Record<Lobe, [number, number, number]> = {
  value: [-1, 0.2, 0.15],
  people: [-0.45, 0.62, 0],
  agile: [0.35, 0.62, 0.1],
  agents: [0.05, -0.3, 0.35],
  code: [-0.7, -0.22, -0.2],
  data: [0.85, 0.3, -0.2],
  platform: [0.95, -0.15, 0.1],
}
export const BRAIN: [number, number, number] = [1.55, 1.02, 0.95]

type Place = Neuron['at']
const AXES = [0, 1, 2] as const
/** How far two neurons push each other away, and how much of the brain they can fill. */
const REACH = 0.55
const FILL = 0.86

/** The roles in one line, from the first to the last. */
const roleNeurons = (roles: MindRole[]): Neuron[] =>
  roles.map((role, i) => ({
    name: role.title,
    kind: 'role',
    lobe: 'people',
    roles: [i],
    at: [-0.85 + (1.7 * i) / Math.max(1, roles.length - 1), 0.08 + 0.2 * Math.sin(i * 2.4), 0.25 * Math.cos(i * 2.1)],
  }))

/** What a role names: its technologies, then its strengths. */
const namedBy = (role: MindRole): Pick<Neuron, 'name' | 'kind' | 'lobe'>[] => [
  ...role.stack.map((name) => ({ name, kind: 'skill' as const, lobe: LOBE[name] ?? 'platform' })),
  ...role.brings.map(({ name, lobe }) => ({ name, kind: 'strength' as const, lobe })),
]

/** One neuron for each name, linked to every role that names it. */
function link(roles: MindRole[]): Mind {
  const neurons = roleNeurons(roles)
  const synapses: Mind['synapses'] = roles.slice(1).map((_, i) => [i, i + 1])
  roles.forEach((role, i) => {
    for (const named of namedBy(role)) {
      let neuron = neurons.find((one) => one.kind === named.kind && one.name === named.name)
      if (!neuron) {
        neuron = { ...named, roles: [], at: HOME[named.lobe] }
        neurons.push(neuron)
      }
      neuron.roles.push(i)
      synapses.push([i, neurons.indexOf(neuron)])
    }
  })
  return { neurons, synapses }
}

/** The start: around its lobe, on a small sphere where each neuron has its own direction. */
function startAt(lobe: Lobe, i: number, count: number) {
  const turn = i * 2.39996
  const y = 1 - (2 * (i + 0.5)) / count
  const r = Math.sqrt(1 - y * y)
  const direction = [Math.cos(turn) * r, y, Math.sin(turn) * r]
  return HOME[lobe].map((home, axis) => home + 0.4 * direction[axis]!) as Place
}

/** Pulled by its lobe and its roles. */
const pull = (one: Neuron, neurons: Neuron[]) =>
  AXES.map((axis) => {
    const middle = one.roles.reduce((sum, i) => sum + neurons[i]!.at[axis], 0) / one.roles.length
    return (HOME[one.lobe][axis] - one.at[axis]) * 0.05 + (middle - one.at[axis]) * 0.012
  }) as Place

/** Adds to `move` how another neuron pushes this one. A neuron does not push itself: its gap is zero. */
function push(move: Place, one: Neuron, other: Neuron) {
  const gap = one.at.map((value, axis) => value - other.at[axis]!)
  const far = Math.hypot(...gap) || 0.01
  const force = Math.max(0, REACH - far)
  for (const axis of AXES) move[axis] += (gap[axis]! / far) * force * 0.09
}

/** The same place, or the edge of the brain in its direction. */
function insideBrain(at: Place) {
  const out = Math.max(1, Math.hypot(...at.map((value, axis) => value / (BRAIN[axis]! * FILL))))
  return at.map((value) => value / out) as Place
}

function settle(one: Neuron, neurons: Neuron[]) {
  const move = pull(one, neurons)
  for (const other of neurons) push(move, one, other)
  one.at = insideBrain(one.at.map((value, axis) => value + move[axis]!) as Place)
}

/** The career, drawn by a small simulation. Same input, same brain. */
export function buildMind(roles: MindRole[]): Mind {
  const { neurons, synapses } = link(roles)
  const small = neurons.slice(roles.length)
  small.forEach((one, i) => {
    one.at = startAt(one.lobe, i, small.length)
  })
  for (let step = 0; step < 160; step++) for (const one of small) settle(one, neurons)
  return { neurons, synapses }
}

const COMMON =
  /^(avec|dans|pour|sans|mais|leur|leurs|notre|votre|cette|sont|être|plus|tout|tous|with|from|that|this|they|their|them|have|what|when|which|your|more|into|team|équipe|first|before|about|need|besoin|reliable|fiables?|clear|clairs?)$/
const stems = (value: string) =>
  new Set(
    [...value.toLowerCase().matchAll(/\p{L}{4,}/gu)]
      .filter(([word]) => !COMMON.test(word))
      .map(([word]) => word.replace(/s$/, '').slice(0, 6)),
  )
/** What answers a need: technologies named, strengths and roles that share its words. Reads words, understands nothing more. */
export function recall(need: string, roles: MindRole[]) {
  const words = stems(need)
  const shares = (value: string) => [...stems(value)].some((word) => words.has(word))
  const { found, missing } = matchRole(need, roles)
  return {
    found,
    missing,
    strengths: [
      ...new Set(
        roles
          .flatMap((role) => role.brings)
          .filter((one) => shares(`${one.name} ${one.proof}`))
          .map((one) => one.name),
      ),
    ],
    roles: roles
      .filter((role) => shares(`${role.title} ${role.summary}`))
      .map((role) => `${role.title}, ${role.company}`),
  }
}
