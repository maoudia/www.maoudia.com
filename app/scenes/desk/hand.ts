// The pointer on the desk: it turns the view, or touches an object.
import { Raycaster, Vector2, type Camera, type Object3D, type Scene } from 'three'

/** Tells which object is under the pointer, or an empty name. */
export function createFinder(canvas: HTMLCanvasElement, scene: Scene, camera: Camera) {
  const ray = new Raycaster()
  const spot = new Vector2()
  return (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    spot.set(((event.clientX - rect.x) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.y) / rect.height) * 2)
    ray.setFromCamera(spot, camera)
    let item: Object3D | null = ray.intersectObjects(scene.children, true)[0]?.object ?? null
    while (item && !item.userData.id) item = item.parent
    return (item?.userData.id ?? '') as string
  }
}

interface Touch {
  find: (event: PointerEvent) => string
  pick: (id: string) => void
  /** Another object, or none, is under the pointer. */
  hover: (id: string) => void
  /** Where the view turns from, in radians, then where it goes. */
  aim: () => number
  turnTo: (aim: number) => void
}
/** Under this many pixels, a move is still a click. */
const STILL = 6

export function listenToHand(canvas: HTMLCanvasElement, { find, pick, hover, aim, turnTo }: Touch) {
  let hold: { x: number; aim: number; moved: boolean } | undefined
  let over = ''
  const down = (event: PointerEvent) => {
    hold = { x: event.clientX, aim: aim(), moved: false }
    canvas.setPointerCapture(event.pointerId)
  }
  const drag = (from: NonNullable<typeof hold>, event: PointerEvent) => {
    const distance = event.clientX - from.x
    if (Math.abs(distance) > STILL) from.moved = true
    if (from.moved) turnTo(from.aim - distance * 0.006)
  }
  const move = (event: PointerEvent) => {
    if (hold) return drag(hold, event)
    const id = find(event)
    if (id === over) return
    over = id
    canvas.style.cursor = id ? 'pointer' : 'grab'
    hover(id)
  }
  const lift = (event: PointerEvent) => {
    const id = hold && !hold.moved && event.type === 'pointerup' ? find(event) : ''
    if (id) pick(id)
    hold = undefined
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', lift)
  canvas.addEventListener('pointercancel', lift)
  return () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', lift)
    canvas.removeEventListener('pointercancel', lift)
  }
}
