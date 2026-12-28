// Where each book goes, in three arrangements. Only numbers: no screen, no three.js.
export type Arrangement = 'shelf' | 'galaxy' | 'helix'
export interface Place {
  x: number
  y: number
  z: number
}
interface Turned extends Place {
  yaw: number
}

export const TALL = 3
export const DEEP = 2
export const FOV = 35
/** The case is a part of a circle around the reader. */
export const CURVE = 24
export const ROW = 3.45
const STEP = 2.32
/** The books show their spine: a quarter turn. */
const SPINE = -Math.PI / 2
/** The room the camera leaves in front of each arrangement. */
const ROOM: Record<Arrangement, number> = { shelf: 0.6, galaxy: 9, helix: 2.5 }

/** The height of the view at a distance of 1. */
export const VIEW = 2 * Math.tan((FOV * Math.PI) / 360)

/** As many rows as the shape of the screen asks for. */
export function shelfPlan(total: number, aspect: number) {
  const rows = Math.max(1, Math.round(Math.sqrt((total * STEP) / (ROW * aspect))))
  const each = Math.ceil(total / rows)
  const widest = each * STEP
  return { rows, each, widest, size: { x: widest + 3.6, y: rows * ROW + 1.4 } }
}
/** The book number `index`, standing on its plank. */
export function shelfPlace(
  { rows, each }: Pick<ReturnType<typeof shelfPlan>, 'rows' | 'each'>,
  index: number,
  total: number,
  tall: number,
): Turned {
  const row = Math.floor(index / each)
  const inRow = Math.min(each, total - row * each)
  const turn = (((index % each) - (inRow - 1) / 2) * STEP) / CURVE
  return {
    x: Math.sin(turn) * CURVE,
    y: (rows / 2 - row - 1) * ROW + tall / 2,
    z: CURVE - Math.cos(turn) * CURVE,
    yaw: SPINE - turn,
  }
}

export const GALAXY_SIZE = { x: 33, y: 22 }
/** One constellation per subject: its middle, and its size for this number of books. */
export function constellation(index: number, total: number, books: number) {
  const around = (index / total) * Math.PI * 2
  const radius = books > 1 ? 1.3 + books * 0.33 : 0
  return { centre: { x: Math.sin(around) * 14, y: -Math.cos(around) * 5.2, z: Math.cos(around) * 11 }, radius }
}
export function starPlace({ centre, radius }: ReturnType<typeof constellation>, index: number, books: number): Place {
  const turn = (index / books) * Math.PI * 2 + 0.5
  return { x: centre.x + Math.cos(turn) * radius, y: centre.y + Math.sin(turn) * radius, z: centre.z }
}

export function helixSize(total: number, aspect: number) {
  const long = total * 0.98 + 2
  return aspect > 1 ? { x: long, y: 11.5 } : { x: 11, y: long }
}
/** Two strands, as in DNA. It lies down on a wide screen, and stands on a narrow one. */
export function helixPlace(index: number, total: number, spin: number, wide: boolean): Turned {
  const pair = index >> 1
  const turn = pair * 0.62 + (index % 2) * Math.PI + spin * 2.2
  const along = (pair - (total / 2 - 1) / 2) * 1.96
  const across = Math.sin(turn) * 3.5
  return {
    x: wide ? along : across,
    y: wide ? across : -along,
    z: Math.cos(turn) * 3,
    yaw: SPINE + Math.sin(turn) * 0.4,
  }
}

/** How far the camera stands to see all of it. */
export const distanceOf = (mode: Arrangement, size: { x: number; y: number }, aspect: number) =>
  Math.max(size.y, size.x / aspect) / VIEW + ROOM[mode]

/** The part of the way to do in `dt` seconds. */
export const easing = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)
/** The same angle, between minus half a turn and half a turn. */
export const shortest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
/** A spine that faces the reader when the library is turned by `turn`. */
export const facing = (turn: number) => SPINE - turn
