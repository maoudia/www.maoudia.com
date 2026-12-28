const STEPS: Record<string, readonly [number, number]> = {
  ArrowLeft: [0.08, 0],
  ArrowRight: [-0.08, 0],
  ArrowUp: [0, 0.08],
  ArrowDown: [0, -0.08],
}

/** A person can put the assistant anywhere, with the pointer or with the arrows. */
export function useGuideDrag(
  face: Readonly<Ref<HTMLElement | null>>,
  { at, room, put }: GuidePlace,
  { shy, open, tip }: GuideFlags,
  react: { stroke: () => void; cheer: () => void; hide: () => void },
) {
  const dragging = ref(false)
  let dragged = false
  let grab: { x: number; y: number; fromX: number; fromY: number } | undefined

  function take(event: PointerEvent) {
    if (event.button) return
    dragged = false
    grab = { x: event.clientX, y: event.clientY, fromX: at.value.x, fromY: at.value.y }
    face.value!.setPointerCapture(event.pointerId)
  }
  function carry(event: PointerEvent) {
    if (!grab) {
      react.stroke()
      return
    }
    const x = event.clientX - grab.x
    const y = event.clientY - grab.y
    if (!dragging.value) {
      if (Math.hypot(x, y) < 7) return
      dragging.value = dragged = true
      shy.value = open.value = false
      tip.value = ''
    }
    at.value = {
      x: Math.max(-0.2, Math.min(1, grab.fromX - x / Math.max(1, room.value.w))),
      y: Math.max(0, Math.min(1, grab.fromY - y / Math.max(1, room.value.h))),
    }
  }
  function drop() {
    grab = undefined
    if (!dragging.value) return
    dragging.value = false
    // Pushed behind the edge, it understands.
    const pushed = at.value.x * room.value.w < -room.value.face * 0.3
    put(at.value)
    if (pushed) react.hide()
    else react.cheer()
  }
  function nudge(event: KeyboardEvent) {
    const step = STEPS[event.key]
    if (!step || open.value) return
    event.preventDefault()
    put({ x: at.value.x + step[0], y: at.value.y + step[1] })
  }
  const isHeld = () => Boolean(grab)
  /** True for the click that ends a drag, once. */
  function endsDrag() {
    const was = dragged
    dragged = false
    return was
  }
  return { dragging, take, carry, drop, nudge, isHeld, endsDrag }
}
