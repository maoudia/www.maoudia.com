// The neurons as boxes on the screen: how much room each one takes, and how they keep apart. Numbers only.
export interface Box {
  /** Where the neuron is, in pixels, before any push. */
  x: number
  y: number
  /** From 0 at the back to 1 at the front. */
  near: number
  scale: number
  /** The size of the label with its name, then the height of the name alone. */
  wide: number
  high: number
  tall: number
}
export type Push = [x: number, y: number]
export interface Room {
  wide: number
  high: number
  /** What floats over the top of the brain, in pixels. */
  head: number
}
export const newBox = (): Box => ({ x: 0, y: 0, near: 0, scale: 1, wide: 0, high: 0, tall: 0 })

/** A box as it is drawn, with a margin. The name hangs under the neuron: its middle is `down` lower. */
interface Drawn {
  x: number
  y: number
  wide: number
  high: number
  down: number
  push: Push
}
const drawn = ({ x, y, wide, high, tall, scale }: Box, push: Push): Drawn => ({
  x,
  y,
  wide: wide * scale + 8,
  high: high * scale + 8,
  down: (tall * scale) / 2,
  push,
})

/** Pushes two boxes that touch away from each other, on the side where it is shortest. */
function part(one: Drawn, two: Drawn) {
  const x = one.x + one.push[0] - two.x - two.push[0]
  const y = one.y + one.push[1] + one.down - two.y - two.push[1] - two.down
  const overX = (one.wide + two.wide) / 2 - Math.abs(x)
  const overY = (one.high + two.high) / 2 - Math.abs(y)
  if (overX <= 0 || overY <= 0) return
  const axis = overX < overY ? 0 : 1
  const [over, gap] = axis ? [overY, y] : [overX, x]
  const by = over * 0.26 * (gap < 0 ? -1 : 1)
  one.push[axis] += by
  two.push[axis] -= by
}
function keepInside({ x, y, wide, high, down, push }: Drawn, room: Room) {
  if (x < 0 || x > room.wide || y < 0 || y > room.high) return
  push[0] = Math.min(room.wide - wide / 2 - x, Math.max(wide / 2 - x, push[0]))
  push[1] = Math.min(room.high - high / 2 - down - y, Math.max(room.head + high / 2 - down - y, push[1]))
}
/** Changes `pushes` so that these boxes can be read, names included. */
export function keepApart(boxes: Box[], pushes: Push[], room: Room, rounds: number) {
  const all = boxes.map((box, i) => drawn(box, pushes[i]!))
  for (let round = 0; round < rounds; round++) {
    all.forEach((one, i) => {
      for (let other = i + 1; other < all.length; other++) part(one, all[other]!)
    })
    for (const one of all) keepInside(one, room)
  }
}
