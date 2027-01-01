// The hand on the picture: one finger moves, a corner resizes, the round handle turns, two fingers do both.
import {
  cleanSize,
  cleanTurn,
  dragTo,
  frameAt,
  isCover,
  pullEdge,
  reach,
  type Frame,
  type Layer,
  type Point,
  type Side,
  type Sides,
} from '~/brand/layers'

interface Scene {
  frames: readonly Frame[]
  layer?: Layer
  full: Sides
  zoom: number
}
type Grip = 'move' | 'size' | 'turn' | 'pinch' | 'crop'
interface Hold {
  grip: Grip
  layer: Layer
  frame: Frame
  from: Point
  far: number
  angle: number
  /** The edge that is cut. */
  side: Side
}
interface Signals {
  pick: (id: string) => void
  place: (part: Partial<Layer>) => void
}

const cutBy = ({ layer, frame, from, side }: Hold, to: Point, { full, zoom }: Scene) =>
  pullEdge(layer, side, { x: to.x - from.x, y: to.y - from.y }, { frame, full, zoom })
/** What was taken: a handle, or the picture itself. */
function gripIn({ target }: Event) {
  const { grip, side = 0 } = (target as HTMLElement).dataset as { grip?: Grip; side?: string }
  return { grip, side: Number(side) as Side }
}

export function useHandles(board: Readonly<Ref<HTMLElement | null>>, scene: () => Scene, { pick, place }: Signals) {
  const fingers = new Map<number, Point>()
  const lines = ref({ x: false, y: false })
  const held = ref(false)
  let hold: Hold | undefined
  let still = true

  function pointOf({ clientX, clientY }: PointerEvent): Point {
    const { left, top, width, height } = board.value!.getBoundingClientRect()
    return { x: (clientX - left) / width, y: (clientY - top) / height }
  }
  /** Between two fingers, or from the middle of the frame to the only one. */
  function span(middle: Point) {
    const [first, second] = [...fingers.values()]
    return second ? reach(second, first!, scene().full) : reach(first!, middle, scene().full)
  }
  /** Starts from what is on the picture now. It starts again when a finger comes or goes. */
  function take(grip: Grip, side: Side = 0) {
    const { frames, layer } = scene()
    const frame = frames.find(({ id }) => id === layer?.id)
    hold = undefined
    const from = [...fingers.values()][0]
    if (!frame || !layer || !from) return
    hold = { grip, layer: { ...layer }, frame, from, side, ...span(frame) }
  }
  function move({ layer, frame, from }: Hold, to: Point) {
    const zoom = isCover(layer) ? 1 : scene().zoom
    const next = dragTo(layer, frame, { x: to.x - from.x, y: to.y - from.y }, { zoom })
    lines.value = next.lines
    place(next.place)
  }
  function stretch({ grip, layer, frame, far, angle }: Hold) {
    const now = span(frame)
    place({
      ...(grip !== 'turn' && { size: cleanSize(layer, (layer.size * now.far) / Math.max(far, 1)) }),
      ...(grip !== 'size' && !isCover(layer) && { turn: cleanTurn(layer.turn + now.angle - angle, 3) }),
    })
  }

  /** What a finger takes: what is chosen first, then what is in front. */
  const under = (point: Point) => {
    const { frames, full, layer } = scene()
    return frameAt(frames, point, full, layer?.id)
  }
  async function down(event: PointerEvent) {
    if (event.button) return
    const { layer } = scene()
    const point = pointOf(event)
    const { grip, side } = gripIn(event)
    still = !grip
    const id = grip ? layer?.id : under(point)?.id
    // On a touch screen, a finger on something else may be scrolling the page: only a tap chooses it.
    if (event.pointerType === 'touch' && id !== layer?.id) return
    pick(id ?? '')
    if (!id) return
    fingers.set(event.pointerId, point)
    board.value!.setPointerCapture(event.pointerId)
    held.value = true
    await nextTick()
    take(fingers.size > 1 ? 'pinch' : (grip ?? 'move'), side)
  }
  function drag(event: PointerEvent) {
    if (!fingers.has(event.pointerId)) return
    const point = pointOf(event)
    fingers.set(event.pointerId, point)
    if (!hold) return
    if (still && reach(point, hold.from, sidesNow()).far < 4) return
    still = false
    if (hold.grip === 'move') move(hold, point)
    else if (hold.grip === 'crop') place(cutBy(hold, point, scene()))
    else stretch(hold)
  }
  const sidesNow = () => ({ w: board.value!.clientWidth, h: board.value!.clientHeight })
  function up(event: PointerEvent) {
    if (!fingers.delete(event.pointerId)) return
    lines.value = { x: false, y: false }
    held.value = fingers.size > 0
    if (fingers.size) take('move')
    else hold = undefined
  }
  /** A click that moved nothing chooses what is in front. */
  function tap(event: MouseEvent) {
    if (!still || gripIn(event).grip) return
    pick(frameAt(scene().frames, pointOf(event as PointerEvent), scene().full)?.id ?? '')
  }
  return { lines, held, down, drag, up, tap }
}
