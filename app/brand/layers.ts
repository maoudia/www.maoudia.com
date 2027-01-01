// What a person puts on a drawing, and how it moves. Numbers in, numbers out: nothing is drawn here.
// A place is a share of the picture, so that the same arrangement goes on every size.
export interface Pose {
  /** The middle, 0 to 1. For the drawing and the words of the studio: how far they moved. */
  x: number
  y: number
  /** The longest side, or the height of the letters, as a share of the short side of the picture. For the drawing and the words: how many times larger. */
  size: number
  /** In degrees. */
  turn: number
}
/** What is cut from the top, the right, the bottom and the left of a picture, as shares of it. */
export type Trim = readonly [number, number, number, number]
const WHOLE: Trim = [0, 0, 0, 0]
interface Base extends Pose {
  id: string
  opacity: number
  hidden?: boolean
  flip?: boolean
  trim?: Trim
}
export type Effect = 'none' | 'mono' | 'duo'
export const figures = ['disc', 'ring', 'tile', 'capsule'] as const
export type Figure = (typeof figures)[number]
export type Layer = Base &
  (
    | { kind: 'art' }
    | { kind: 'words' }
    /** `round`: the corners, from 0 to 1. `cover` fills the whole picture. */
    | { kind: 'photo'; src: string; ratio: number; round: number; cover?: boolean; effect: Effect }
    | { kind: 'sign'; src: string; ratio: number }
    | { kind: 'text'; text: string; color: string }
    | { kind: 'shape'; figure: Figure; color: string }
  )
export type Kind = Layer['kind']
export type Extra = Exclude<Layer, { kind: 'art' | 'words' }>
export const isExtra = (layer: Layer): layer is Extra => layer.kind !== 'art' && layer.kind !== 'words'

const STILL = { x: 0, y: 0, size: 1, turn: 0, opacity: 1 }
/** An icon has no words of its own. */
export const startLayers = (what: 'banner' | 'icon' | 'wall' | 'sign'): Layer[] => [
  { id: 'art', kind: 'art', ...STILL },
  ...(what === 'icon' || what === 'sign' ? [] : [{ id: 'words', kind: 'words' as const, ...STILL }]),
]

export interface Sides {
  w: number
  h: number
}
/** Where a layer is on the picture: its middle and its sides, as shares of the picture. */
export interface Frame extends Sides {
  id: string
  x: number
  y: number
  turn: number
}

const RATIOS: Record<Figure, number> = { disc: 1, ring: 1, tile: 1, capsule: 2.6 }
function coverSides(ratio: number, size: number, { w, h }: Sides): Sides {
  const high = Math.max(h, w / ratio) * size
  return { w: high * ratio, h: high }
}
export const isCover = (layer: Layer) => layer.kind === 'photo' && Boolean(layer.cover)
function ratioOf(layer: Exclude<Extra, { kind: 'text' }>) {
  return layer.kind === 'shape' ? RATIOS[layer.figure] : layer.ratio
}
/** The sides of a whole layer in pixels, before its edges are cut. The ones of a text depend on its letters: `wide` measures them, for a size of 1. */
export function sidesOf(layer: Extra, full: Sides, wide: (text: string) => number): Sides {
  const unit = Math.min(full.w, full.h) * layer.size
  if (layer.kind === 'text') {
    const rows = layer.text.split('\n')
    return { w: Math.max(0.3, ...rows.map(wide)) * unit, h: rows.length * unit * LEADING }
  }
  if (layer.kind === 'photo' && layer.cover) return coverSides(layer.ratio, layer.size, full)
  const ratio = ratioOf(layer)
  return ratio >= 1 ? { w: unit, h: unit / ratio } : { w: unit * ratio, h: unit }
}
export const LEADING = 1.12
const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))
/** The middle of a layer. A photo that fills the picture never shows its edges, whatever the size of the picture. */
export function middleOf(layer: Extra, { w, h }: Sides, full: Sides) {
  if (!isCover(layer)) return { x: layer.x, y: layer.y }
  const held = (value: number, share: number) => clamp(value, 1 - share / 2, share / 2)
  return { x: held(layer.x, w / full.w), y: held(layer.y, h / full.h) }
}
/** The drawing or the words of the studio, in pixels, before anyone moved them. */
export interface Part extends Sides {
  x: number
  y: number
}
/** A sign alone: as large as the picture allows. A ground leaves air around it; a person cut at the bottom stands on the edge. */
export function signPart({ w, h, sits }: Sides & { sits?: boolean }, full: Sides, grounded: boolean): Part {
  const air = grounded ? Math.min(w, h) * 0.16 : 0
  const scale = Math.min(full.w / (w + air * 2), full.h / (h + air * (sits ? 1 : 2)))
  const sides = { w: w * scale, h: h * scale }
  return { ...sides, x: full.w / 2, y: sits ? full.h - sides.h / 2 : full.h / 2 }
}
/** What is left once the edges are cut: its sides, and how far its middle moved. */
export function leftOf({ w, h }: Sides, [top, right, bottom, left] = WHOLE) {
  return {
    w: w * (1 - left - right),
    h: h * (1 - top - bottom),
    dx: (w * (left - right)) / 2,
    dy: (h * (top - bottom)) / 2,
  }
}
export function partOf(part: Part, { trim }: Layer): Part {
  const { w, h, dx, dy } = leftOf(part, trim)
  return { x: part.x + dx, y: part.y + dy, w, h }
}
export const frameOf = (layer: Layer, { x, y, w, h }: Part, full: Sides): Frame => ({
  id: layer.id,
  x: x / full.w + layer.x,
  y: y / full.h + layer.y,
  w: (w * layer.size) / full.w,
  h: (h * layer.size) / full.h,
  turn: layer.turn,
})
export function extraFrame(layer: Extra, sides: Sides, full: Sides): Frame {
  return { id: layer.id, ...middleOf(layer, sides, full), w: sides.w / full.w, h: sides.h / full.h, turn: layer.turn }
}

/** From -180 to 180, and straight when it is nearly straight. */
export function cleanTurn(turn: number, snap = 0) {
  const near = Math.round(turn / 15) * 15
  const held = Math.abs(turn - near) <= snap ? near : turn
  return Math.round(((((held + 180) % 360) + 360) % 360) * 10 - 1800) / 10
}
/** The smallest and the largest size of each kind. A photo that fills the picture never shows its edges. */
export function limitsOf(layer: Layer): [number, number] {
  if (!isExtra(layer)) return [0.2, 4]
  if (layer.kind === 'text') return [0.02, 1]
  return isCover(layer) ? [1, 4] : [0.04, 4]
}
export const cleanSize = (layer: Layer, size: number) => clamp(size, ...limitsOf(layer))

/** Moves the middle of a frame, and holds it on the middle of the picture when it is close. `zoom`: how much an icon shrinks its subject. */
export function dragTo(layer: Layer, from: Frame, by: { x: number; y: number }, { snap = 0.012, zoom = 1 } = {}) {
  const held = (value: number) => (Math.abs(value - 0.5) < snap ? 0.5 : value)
  const [x, y] = [held(clamp(from.x + by.x, -0.2, 1.2)), held(clamp(from.y + by.y, -0.2, 1.2))]
  return {
    place: { x: layer.x + (x - from.x) / zoom, y: layer.y + (y - from.y) / zoom },
    lines: { x: x === 0.5, y: y === 0.5 },
  }
}
/** An icon that needs room shrinks its subject, towards its middle or its foot: the frame follows. */
export const zoomFrame = (frame: Frame, { by, foot }: { by: number; foot?: boolean }): Frame => ({
  ...frame,
  x: 0.5 + (frame.x - 0.5) * by,
  y: foot ? 1 + (frame.y - 1) * by : 0.5 + (frame.y - 0.5) * by,
  w: frame.w * by,
  h: frame.h * by,
})
/** A point of a frame, where (0, 0) is its middle and (1, 1) its last corner. It stays on the picture, so that a hand can take it. */
export function gripOf(frame: Frame, [across, down]: readonly [number, number], full: Sides) {
  const [dx, dy] = [(across * frame.w * full.w) / 2, (down * frame.h * full.h) / 2]
  const turn = (frame.turn * Math.PI) / 180
  return {
    x: clamp(frame.x + (dx * Math.cos(turn) - dy * Math.sin(turn)) / full.w, 0, 1),
    y: clamp(frame.y + (dx * Math.sin(turn) + dy * Math.cos(turn)) / full.h, 0, 1),
  }
}

export interface Point {
  x: number
  y: number
}
/** From the middle of a frame to a point, in pixels: how far, and in which direction. */
export function reach({ x, y }: Point, middle: Point, full: Sides) {
  const [dx, dy] = [(x - middle.x) * full.w, (y - middle.y) * full.h]
  return { far: Math.hypot(dx, dy), angle: (Math.atan2(dy, dx) * 180) / Math.PI }
}
const holds = (frame: Frame, point: Point, full: Sides) => {
  const { far, angle } = reach(point, frame, full)
  const turned = ((angle - frame.turn) * Math.PI) / 180
  return (
    Math.abs(far * Math.cos(turned)) <= (frame.w * full.w) / 2 &&
    Math.abs(far * Math.sin(turned)) <= (frame.h * full.h) / 2
  )
}
/** The frame under a finger. They come from the back to the front; the one that is already chosen stays chosen. */
export function frameAt(frames: readonly Frame[], point: Point, full: Sides, chosen = '') {
  const under = frames.filter((frame) => holds(frame, point, full))
  return under.find(({ id }) => id === chosen) ?? under.at(-1)
}

/** A picture has edges to cut. A scene in 3D and words have none, and a photo that fills is cut by the picture itself. */
export const canCrop = (layer: Layer, flat: boolean) =>
  layer.kind === 'sign' || (layer.kind === 'photo' && !layer.cover) || (layer.kind === 'art' && flat)
/** The top, the right, the bottom, the left. */
export type Side = 0 | 1 | 2 | 3
/** The frame as it is seen, on its page. */
interface View {
  frame: Frame
  full: Sides
  /** How much an icon shrinks its subject. */
  zoom?: number
}
const spin = ({ x, y }: Point, turn: number): Point => {
  const angle = (turn * Math.PI) / 180
  return { x: x * Math.cos(angle) - y * Math.sin(angle), y: x * Math.sin(angle) + y * Math.cos(angle) }
}
/** In a mirror, the left of the frame is the right of the picture. */
const edgeOf = ({ flip }: Layer, side: Side) => (flip && side % 2 ? (side + 2) % 4 : side) as Side
export const cutAt = (layer: Layer, side: Side) => (layer.trim ?? WHOLE)[edgeOf(layer, side)]
/** Moves one edge, up to a share of the picture that is cut. What is left does not move on the page. */
export function cropTo(layer: Layer, side: Side, to: number, { frame, full, zoom = 1 }: View) {
  const trim = [...(layer.trim ?? WHOLE)] as [number, number, number, number]
  const edge = edgeOf(layer, side)
  const rest = 1 - trim[edge] - trim[((edge + 2) % 4) as Side]
  const held = clamp(to, 0, trim[edge] + rest - 0.05)
  // The middle goes half as far as the edge.
  const half = ((held - trim[edge]) / rest / 2) * (side === 0 || side === 3 ? 1 : -1)
  trim[edge] = held
  const moved = side % 2 ? { x: half * frame.w * full.w, y: 0 } : { x: 0, y: half * frame.h * full.h }
  const seen = spin(moved, frame.turn)
  // The drawing of the studio counts from its own middle, which moved too.
  const own = isExtra(layer) ? 0 : 1 / layer.size
  return {
    trim,
    x: layer.x + (seen.x - moved.x * own) / full.w / zoom,
    y: layer.y + (seen.y - moved.y * own) / full.h / zoom,
  }
}
/** An edge that follows a hand, which moved by a share of the page. */
export function pullEdge(layer: Layer, side: Side, by: Point, view: View) {
  const { frame, full } = view
  const { x, y } = spin({ x: by.x * full.w, y: by.y * full.h }, -frame.turn)
  const inward = [y / frame.h / full.h, -x / frame.w / full.w, -y / frame.h / full.h, x / frame.w / full.w][side]!
  const rest = 1 - cutAt(layer, side) - cutAt(layer, ((side + 2) % 4) as Side)
  return cropTo(layer, side, cutAt(layer, side) + inward * rest, view)
}
/** The largest square in the middle of what is left. */
export function squareTrim({ trim = WHOLE }: Layer, frame: Frame, full: Sides): Trim {
  const [w, h] = [frame.w * full.w, frame.h * full.h]
  const [top, right, bottom, left] = trim
  const across = (Math.max(0, 1 - h / w) / 2) * (1 - left - right)
  const down = (Math.max(0, 1 - w / h) / 2) * (1 - top - bottom)
  return [top + down, right + across, bottom + down, left + across]
}

/** Puts a layer one step to the front or to the back. */
export function stepLayer(layers: readonly Layer[], id: string, by: 1 | -1): Layer[] {
  const from = layers.findIndex((layer) => layer.id === id)
  const to = from + by
  if (from < 0 || to < 0 || to >= layers.length) return [...layers]
  const next = [...layers]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
/** A photo fills the background: whole, straight, and behind everything. */
export function coverWith(layers: readonly Layer[], id: string, cover: boolean): Layer[] {
  const layer = layers.find((one) => one.id === id)
  if (layer?.kind !== 'photo') return [...layers]
  const placed = {
    ...layer,
    cover,
    ...(layer.trim && { trim: undefined }),
    x: 0.5,
    y: 0.5,
    turn: 0,
    size: cover ? 1 : 0.6,
  }
  const rest = layers.filter((one) => one.id !== id)
  return cover ? [placed, ...rest] : layers.map((one) => (one.id === id ? placed : one))
}
/** What is drawn in an app icon that is cut in two: a photo that fills belongs to the background. */
export const layersIn = (layers: readonly Layer[], { layer, bare }: { layer?: boolean; bare?: boolean }) =>
  layers.filter((one) => {
    const back = isCover(one)
    return !one.hidden && !(bare && !back) && !(layer && back)
  })

/** An undo that remembers the whole work as text. Changes that follow each other quickly are one step. */
export function createHistory(write: (state: string) => void, most = 60) {
  let past: string[] = []
  let future: string[] = []
  let last = -Infinity
  /** What an undo just wrote: it is not a change of the person. */
  let own = ''
  function move(from: string[], to: string[], now: string) {
    const state = from.pop()
    if (state === undefined) return
    to.push(now)
    last = -Infinity
    own = state
    write(state)
  }
  return {
    note(before: string, after: string, at: number) {
      if (after === own || before === after) return
      own = ''
      if (at - last > 700) past = [...past, before].slice(-most)
      last = at
      future = []
    },
    undo: (now: string) => move(past, future, now),
    redo: (now: string) => move(future, past, now),
    clear() {
      past = []
      future = []
    },
    counts: () => ({ past: past.length, future: future.length }),
  }
}
