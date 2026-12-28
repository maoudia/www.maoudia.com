// What a person chose is a small graph to read: what links everything stands in the middle, the rest on two sides, in the order that crosses the fewest fibres.
import type { Box, Room } from './boxes'

interface Chosen {
  mind: Mind
  lit: Set<number>
  /** The neuron a person touched. Without it, the roles are in the middle. */
  hub?: number
  boxes: Box[]
}
export interface Seats {
  /** How much the labels shrink, so that all of them have a seat. */
  fit: number
  at: Map<number, [x: number, y: number]>
}
/** What the seats are computed from, in pixels. */
interface Plan {
  edge: number
  top: number
  tall: number
  /** The width of one side. */
  side: number
  count: number
  rows: number
  columns: number
  fit: number
}

/** The mean place of the neurons in the middle that `i` is linked to. A neuron without a link goes half way. */
function rankOf(i: number, heart: number[], synapses: Mind['synapses']) {
  const found = heart.flatMap((one, rank) =>
    synapses.some(([a, b]) => (a === one && b === i) || (a === i && b === one)) ? [rank] : [],
  )
  return found.length ? found.reduce((sum, rank) => sum + rank, 0) / found.length : heart.length / 2
}
function split({ mind: { neurons, synapses }, lit, hub }: Chosen) {
  const all = [...lit]
  const heart = hub === undefined ? all.filter((i) => neurons[i]!.kind === 'role') : [hub]
  const sides = all.filter((i) => !heart.includes(i))
  const rank = new Map(sides.map((i) => [i, rankOf(i, heart, synapses)]))
  const lobe = (i: number) => LOBES.indexOf(neurons[i]!.lobe)
  sides.sort((a, b) => rank.get(a)! - rank.get(b)! || lobe(a) - lobe(b) || a - b)
  return { heart, sides }
}

/** Seat `k` of the sides, on the left: the odd ones go to the same place on the right. */
function sideSeat(k: number, box: Box, plan: Plan): [x: number, y: number] {
  const { edge, side, rows, columns, fit } = plan
  const own = k >> 1
  const mine = k % 2 === 0 ? rows : plan.count - rows
  const down = (Math.floor(own / columns) + 0.5) / Math.ceil(mine / columns)
  const y = plan.top + plan.tall * down - (box.tall * fit) / 2
  if (columns > 1) return [edge + (side * ((own % columns) + 0.5)) / columns, y]
  // One column bends like an arc around the middle. Several stay straight, to keep their distance.
  const width = box.wide * fit
  const bend = Math.max(0, side - width) * (0.12 + 1.5 * (down - 0.5) ** 2)
  return [edge + width / 2 + bend, y]
}

export function seatsFor(chosen: Chosen, { wide, high, head }: Room): Seats {
  const at: Seats['at'] = new Map()
  if (!chosen.lit.size || wide < 2) return { fit: 1, at }
  const { boxes } = chosen
  const { heart, sides } = split(chosen)
  const widest = (of: number[]) => Math.max(0, ...of.map((i) => boxes[i]!.wide))
  const highest = (of: number[]) => Math.max(0, ...of.map((i) => boxes[i]!.high))
  const roomy = wide > 700
  const edge = roomy ? 44 : 4
  const top = head + 6
  const tall = high - top - (roomy ? 34 : 10)
  const side = (wide - 2 * edge - (widest(heart) + 24)) / 2
  const rowHigh = highest(sides) + 10
  const rows = Math.ceil(sides.length / 2)
  const wanted = Math.ceil(rows / Math.max(1, Math.floor(tall / (rowHigh * 0.72))))
  const columns = Math.max(1, Math.min(Math.floor(side / 40) || 1, wanted))
  const smallest = Math.min(
    1,
    side / columns / (widest(sides) + 8),
    tall / Math.ceil(rows / columns) / rowHigh,
    tall / heart.length / (highest(heart) + 8),
  )
  const fit = Math.max(0.62, smallest)
  const plan = { edge, top, tall, side, count: sides.length, rows, columns, fit }
  heart.forEach((i, k) => at.set(i, [wide / 2, top + (tall * (k + 0.5)) / heart.length]))
  sides.forEach((i, k) => {
    const [x, y] = sideSeat(k, boxes[i]!, plan)
    at.set(i, [k % 2 === 0 ? x : wide - x, y])
  })
  return { fit, at }
}
