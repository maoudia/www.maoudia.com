// Drag to turn, click to pick. A book under the mouse comes forward.
import { Raycaster, Vector2, type Object3D, type PerspectiveCamera } from 'three'
import type { Item } from './books'
import type { Reading } from './state'

/** The book under the pointer, or -1. */
export function bookAt({ x, y }: { x: number; y: number }, camera: PerspectiveCamera, items: Item[]) {
  const ray = new Raycaster()
  ray.setFromCamera(new Vector2(x, -y), camera)
  let one: Object3D | null = ray.intersectObjects(items.map((item) => item.mesh))[0]?.object ?? null
  while (one && one.userData.index === undefined) one = one.parent
  return (one?.userData.index as number | undefined) ?? -1
}

interface Answers {
  hit: (at: { x: number; y: number }) => number
  wake: () => void
  onPick: (index: number) => void
}
/** Writes what the pointer does in `reading`. Gives what removes the listeners. */
export function listenToPointer(canvas: HTMLCanvasElement, reading: Reading, { hit, wake, onPick }: Answers) {
  let start = { x: 0, spin: 0, moved: 0 }
  /** From -1 to 1, y going down. */
  const placeOf = (event: PointerEvent) => {
    const at = canvas.getBoundingClientRect()
    return { x: ((event.clientX - at.x) / at.width) * 2 - 1, y: ((event.clientY - at.y) / at.height) * 2 - 1 }
  }
  function hover(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || reading.picked >= 0) return
    reading.over = hit(placeOf(event))
    canvas.style.cursor = reading.over < 0 ? '' : 'pointer'
  }
  function drag(event: PointerEvent) {
    const by = event.clientX - start.x
    start.moved = Math.max(start.moved, Math.abs(by))
    const spin = start.spin + by * 0.008
    reading.spin = reading.mode === 'shelf' ? Math.max(-0.5, Math.min(0.5, spin)) : spin
    wake()
  }
  const listeners = {
    pointerdown(event: PointerEvent) {
      start = { x: event.clientX, spin: reading.spin, moved: 0 }
      reading.held = true
      canvas.setPointerCapture(event.pointerId)
    },
    pointermove(event: PointerEvent) {
      const { x, y } = placeOf(event)
      reading.lookX = x
      reading.lookY = y
      if (reading.held) drag(event)
      else hover(event)
    },
    pointerup(event: PointerEvent) {
      const tap = reading.held && start.moved < 6
      reading.held = false
      if (!tap) return
      const found = hit(placeOf(event))
      onPick(found === reading.picked ? -1 : found)
    },
    pointercancel() {
      reading.held = false
    },
    pointerleave() {
      reading.over = -1
      reading.lookX = reading.lookY = 0
    },
  }
  const names = Object.keys(listeners) as (keyof typeof listeners)[]
  for (const name of names) canvas.addEventListener(name, listeners[name])
  return () => {
    for (const name of names) canvas.removeEventListener(name, listeners[name])
  }
}
