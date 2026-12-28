// What the brain lights up, and what the panel beside it says. Nothing here draws.
import { logoOf } from '../../shared/content/logos.ts'
import type { Lobe, Mind, MindRole, Neuron, recall } from '../../shared/domain/mind.ts'

/** What is in view: one neuron by its number, or one part of the brain. */
export type MindFocus = number | Lobe
type Answer = ReturnType<typeof recall>
interface PanelWords {
  lobes: Record<Lobe, string>
  about: Record<Lobe, string>
  /** Since when a neuron is used, or nothing. */
  since: (neuron: Neuron) => string
}

export const lobeIcons: Record<Lobe, string> = {
  value: 'i-lucide-target',
  people: 'i-lucide-users-round',
  agile: 'i-lucide-refresh-cw',
  agents: 'i-lucide-bot',
  code: 'i-lucide-code-xml',
  data: 'i-lucide-database',
  platform: 'i-lucide-cloud',
}
/** Only a technology has a logo. */
export const neuronLogo = ({ kind, name }: Pick<Neuron, 'kind' | 'name'>) =>
  kind === 'skill' ? logoOf(name) : undefined
export const firmOf = ({ company }: Pick<MindRole, 'company'>) => company.split(',')[0]!
/** "2019", "2019–2022", or "2023 →" for the role of today. */
export function yearsOf({ start, end }: Pick<MindRole, 'start' | 'end'>) {
  const from = start.slice(0, 4)
  const until = end?.slice(0, 4)
  if (!until) return `${from} →`
  return from === until ? from : `${from}–${until}`
}

const placesOf = (neurons: Neuron[], test: (neuron: Neuron, i: number) => boolean) =>
  neurons.flatMap((neuron, i) => (test(neuron, i) ? [i] : []))
const withRoles = (neurons: Neuron[], places: number[]) => [...places, ...places.flatMap((i) => neurons[i]!.roles)]
/** A neuron and those it is linked to. A role does not light the roles before and after it. */
function around({ neurons, synapses }: Mind, at: number) {
  const linked = synapses.filter((ends) => ends.includes(at)).flat()
  const isRole = neurons[at]!.kind === 'role'
  return [at, ...linked.filter((i) => !isRole || neurons[i]!.kind !== 'role')]
}
function answering({ neurons }: Mind, roles: MindRole[], { found, strengths, roles: close }: Answer) {
  const skills = new Set(found.map(({ skill }) => skill))
  const small = placesOf(
    neurons,
    ({ kind, name }) => (kind === 'skill' && skills.has(name)) || (kind === 'strength' && strengths.includes(name)),
  )
  const near = placesOf(
    neurons,
    ({ kind }, i) => kind === 'role' && close.includes(`${roles[i]!.title}, ${roles[i]!.company}`),
  )
  return [...withRoles(neurons, small), ...near]
}
/** The neurons to light: what is in view first, then the answer to the need. */
export function litNeurons(mind: Mind, roles: MindRole[], focus?: MindFocus, answer?: Answer) {
  if (typeof focus === 'number') return new Set(around(mind, focus))
  if (focus) {
    const inside = placesOf(mind.neurons, ({ kind, lobe }) => kind !== 'role' && lobe === focus)
    return new Set(withRoles(mind.neurons, inside))
  }
  return new Set(answer ? answering(mind, roles, answer) : [])
}

const proofsOf = (roles: MindRole[], name: string) =>
  roles.flatMap((role, i) => role.brings.filter((one) => one.name === name).map(({ proof }) => ({ i, proof })))
/** The panel says the same thing as the brain, in words: the strengths with their proof first, then the tools. */
export function panelOf(mind: Mind, roles: MindRole[], focus: MindFocus, words: PanelWords) {
  const inside = [...litNeurons(mind, roles, focus)].map((i) => ({ i, ...mind.neurons[i]! }))
  const strengths = inside.filter(({ kind }) => kind === 'strength')
  const tools = inside.filter(({ kind }) => kind === 'skill')
  if (typeof focus !== 'number') {
    const proofs = strengths.map(({ i, name }) => ({ i, name, proof: proofsOf(roles, name).at(-1)!.proof }))
    return { title: words.lobes[focus], under: '', text: words.about[focus], proofs, tools }
  }
  const neuron = mind.neurons[focus]!
  const role = roles[focus]
  if (role) {
    const proofs = strengths.map(({ i, name }) => ({ i, name, proof: proofsOf([role], name)[0]!.proof }))
    const under = `${role.company} · ${yearsOf(role)}`
    return { title: neuron.name, under, text: role.summary, proofs, tools }
  }
  const seen =
    neuron.kind === 'strength'
      ? proofsOf(roles, neuron.name)
      : neuron.roles.map((i) => ({ i, proof: roles[i]!.summary }))
  return {
    title: neuron.name,
    under: [words.lobes[neuron.lobe], words.since(neuron)].filter(Boolean).join(' · '),
    text: '',
    proofs: seen.map(({ i, proof }) => ({ i, name: `${roles[i]!.title}, ${firmOf(roles[i]!)}`, proof })),
    tools: [],
  }
}
