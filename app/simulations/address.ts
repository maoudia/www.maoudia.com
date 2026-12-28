// From a messy address to the offers of one home: what each network answers, and when.
type Part = 'number' | 'street' | 'place' | 'zip' | 'city'
export type Net = 'box' | 'fibre' | 'radio' | 'satellite'
/** Three addresses as people type them, what they mean, and the speed each network can sell there, in Mb/s. All made up. */
export const homes: {
  typed: string
  ref: string
  sure: number
  parts: { kind: Part; value: string; fixed?: boolean }[]
  speed: Partial<Record<Net, number>>
}[] = [
  {
    typed: '12 b r de la gare 59000 lile',
    ref: '59350_EX12_00012_bis',
    sure: 96,
    parts: [
      { kind: 'number', value: '12 bis', fixed: true },
      { kind: 'street', value: 'Rue de la Gare', fixed: true },
      { kind: 'zip', value: '59000' },
      { kind: 'city', value: 'Lille', fixed: true },
    ],
    speed: { box: 150, fibre: 1000, satellite: 100 },
  },
  {
    typed: 'le bout du monde, chez martin, 29 plouneour',
    ref: '29203_EX07_00001',
    sure: 78,
    parts: [
      { kind: 'place', value: 'Le Bout du Monde' },
      { kind: 'zip', value: '29190', fixed: true },
      { kind: 'city', value: 'Plounéour-Ménez', fixed: true },
    ],
    speed: { radio: 30, satellite: 100 },
  },
  {
    typed: 'Av du parc 3 bat B apt 14 - LYON 69',
    ref: '69383_EX31_00003',
    sure: 91,
    parts: [
      { kind: 'number', value: '3', fixed: true },
      { kind: 'street', value: 'Avenue du Parc', fixed: true },
      { kind: 'zip', value: '69003', fixed: true },
      { kind: 'city', value: 'Lyon' },
    ],
    speed: { box: 200, fibre: 2000, radio: 50, satellite: 100 },
  },
]
/** When each network answers, in seconds. A network that is down is cut at the limit. */
export const ANSWERS: Record<Net, number> = { box: 0.35, fibre: 0.6, radio: 0.9, satellite: 1.3 }
export const CUT = 2
const NETS = Object.keys(ANSWERS) as Net[]
const isLost = (net: Net, down: boolean) => down && net === 'radio'
export const answerAt = (net: Net, down: boolean) => (isLost(net, down) ? CUT : ANSWERS[net])
/** The first moment an offer is on the screen. */
export function firstOffer(home: number, down: boolean, wait: boolean) {
  if (wait) return Math.max(...NETS.map((net) => answerAt(net, down)))
  const able = NETS.filter((net) => homes[home]!.speed[net] && !isLost(net, down))
  return Math.min(...able.map((net) => answerAt(net, down)))
}

type NetworkState = 'waiting' | 'yes' | 'no' | 'lost'
/** Where the four networks are for one home, `seconds` after they were asked. */
export const networksAt = (home: number, down: boolean, seconds: number) =>
  NETS.map((id) => {
    const end = answerAt(id, down)
    const speed = homes[home]!.speed[id] ?? 0
    const state = (): NetworkState => {
      if (seconds < end) return 'waiting'
      if (isLost(id, down)) return 'lost'
      return speed ? 'yes' : 'no'
    }
    return { id, speed, state: state(), filled: Math.min(1, seconds / end) }
  })
/** What the customer can buy now, the fastest first. `wait` shows nothing before the last answer. */
export function offersOf(networks: ReturnType<typeof networksAt>, wait: boolean) {
  if (wait && networks.some((net) => net.state === 'waiting')) return []
  return networks.filter((net) => net.state === 'yes').sort((a, b) => b.speed - a.speed)
}
