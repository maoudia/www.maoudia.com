// The hands on the brain: one finger turns, two fingers zoom and move, the wheel zooms.
import { drag, slide, type View } from './view'

interface Touch {
  view: View
  wake: () => void
  /** Zooms around a point of the stage. */
  zoomAt: (by: number, x: number, y: number) => void
}
/** Over this many pixels, a press is a drag and not a click. */
const DRAG = 8

/** Two fingers on the stage: their middle, and how far they are from each other. */
function pinchOf(stage: HTMLElement, fingers: Map<number, [number, number]>) {
  const [one, two] = [...fingers.values()] as [[number, number], [number, number]]
  const box = stage.getBoundingClientRect()
  return {
    x: (one[0] + two[0]) / 2 - box.x,
    y: (one[1] + two[1]) / 2 - box.y,
    gap: Math.hypot(one[0] - two[0], one[1] - two[1]),
  }
}

/** In the page the wheel scrolls, and zooms with Ctrl or a trackpad pinch. In full screen it always zooms. */
const wheelOn = (stage: HTMLElement, zoomAt: Touch['zoomAt']) => (event: WheelEvent) => {
  if (!event.ctrlKey && !event.metaKey && !stage.closest('[popover]')) return
  event.preventDefault()
  const box = stage.getBoundingClientRect()
  zoomAt(Math.exp(-event.deltaY * (event.ctrlKey ? 0.012 : 0.0025)), event.clientX - box.x, event.clientY - box.y)
}

/** Follows the fingers that are down, and remembers how far they went. */
function followFingers(stage: HTMLElement, { view, wake, zoomAt }: Touch) {
  const fingers = new Map<number, [number, number]>()
  let last: [number, number] = [0, 0]
  let moved = 0
  const down = (event: PointerEvent) => {
    if ((event.target as Element).closest('.tools, .areas')) return
    if (!fingers.size) moved = 0
    last = [event.clientX, event.clientY]
    fingers.set(event.pointerId, last)
    view.held = true
    view.speed = 0
  }
  const pinch = (event: PointerEvent) => {
    const old = pinchOf(stage, fingers)
    fingers.set(event.pointerId, [event.clientX, event.clientY])
    const now = pinchOf(stage, fingers)
    slide(view, now.x - old.x, now.y - old.y)
    moved = 99
    zoomAt(now.gap / (old.gap || 1), now.x, now.y)
  }
  const move = (event: PointerEvent) => {
    if (!fingers.has(event.pointerId)) return
    if (fingers.size === 2) return pinch(event)
    const x = event.clientX - last[0]
    const y = event.clientY - last[1]
    last = [event.clientX, event.clientY]
    fingers.set(event.pointerId, last)
    moved += Math.abs(x) + Math.abs(y)
    drag(view, x, y)
    wake()
  }
  const up = (event: PointerEvent) => {
    fingers.delete(event.pointerId)
    view.held = fingers.size > 0
    const [rest] = fingers.values()
    if (rest) last = rest
  }
  /** The end of a drag is not a choice. */
  const click = (event: MouseEvent) => {
    if (moved > DRAG && event.detail) {
      event.stopPropagation()
      event.preventDefault()
    }
    moved = 0
  }
  return { down, move, up, click }
}

export function listenToHands(stage: HTMLElement, touch: Touch) {
  const { down, move, up, click } = followFingers(stage, touch)
  const wheel = wheelOn(stage, touch.zoomAt)
  stage.addEventListener('pointerdown', down)
  stage.addEventListener('click', click, true)
  stage.addEventListener('wheel', wheel, { passive: false })
  addEventListener('pointermove', move)
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  return () => {
    removeEventListener('pointermove', move)
    removeEventListener('pointerup', up)
    removeEventListener('pointercancel', up)
    stage.removeEventListener('pointerdown', down)
    stage.removeEventListener('click', click, true)
    stage.removeEventListener('wheel', wheel)
  }
}
