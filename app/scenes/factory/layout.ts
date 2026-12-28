// Where things stand in the factory and how they move. Numbers only, no drawing.
export type Spot = [x: number, y: number, z: number]

/** From one station to the next. */
export const GAP = 6.2
/** The length of the line, then of the hall around it. */
export const LINE = GAP * 7.4
export const HALL = GAP * 11.4
/** The floor under the feet of the people. */
export const FLOOR = -0.35

export const stationX = (station: number) => (station - 3) * GAP
/** `count` places in a row, with the middle at 0. */
export const inRow = (count: number, step: number) =>
  Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * step)
/** Starts and stops softly, from 0 to 1. */
export const smooth = (value: number) => {
  const share = Math.min(1, Math.max(0, value))
  return share * share * (3 - 2 * share)
}

/** The carrier goes up and down the hall, and turns around at each end. */
export function carrierAt(time: number) {
  const lap = (time * 0.05) % 2
  const road = LINE * 0.46
  if (lap < 1) return { x: -road + smooth(lap) * road * 2, turn: 0 }
  return { x: road - smooth(lap - 1) * road * 2, turn: Math.PI }
}

/** One spark that flies from the hands of the agents, around the work at `x`. */
export function sparkAt(i: number, x: number, time: number): Spot {
  const age = time * 1.7 + i * 0.137
  const life = age % 1
  const way = i * 2.4 + Math.floor(age)
  const side = i % 2 ? 1 : -1
  return [
    x + side * 1.1 + Math.cos(way) * life * 1.1,
    2.1 + Math.sin(way * 1.7) * 0.5 + life * 0.6 - life * life * 2.6,
    Math.sin(way) * life * 1.1 + 0.3,
  ]
}
