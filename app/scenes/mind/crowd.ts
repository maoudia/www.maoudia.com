// The neurons on the screen. They are HTML, so that logos and names stay sharp: this file says where each one is.
import { Vector3, type Euler, type PerspectiveCamera, type Vector2 } from 'three'
import { keepApart, newBox, type Box, type Push, type Room } from './boxes'
import { seatsFor, type Seats } from './seats'
import { CLOSE, pixelAt, type View } from './view'

interface Neurons {
  mind: Mind
  labels: HTMLElement[]
  places: Vector3[]
  /** Read by the fibres, so that they follow. */
  shift: Vector2[]
}

/** The size of a label, with its name when it shows. */
function measure(label: HTMLElement, box: Box, named: boolean) {
  const name = label.querySelector<HTMLElement>('.name')
  const tall = named && name?.offsetHeight ? name.offsetHeight + 3 : 0
  box.wide = Math.max(label.offsetWidth, tall ? name!.offsetWidth : 0)
  box.high = label.offsetHeight + tall
  box.tall = tall
}

export function createCrowd({ mind, labels, places, shift }: Neurons) {
  const boxes = places.map(newBox)
  const pushes = places.map((): Push => [0, 0])
  const everyone = places.map((_, i) => i)
  const spot = new Vector3()
  let lit = new Set<number>()
  let hub: number | undefined
  let seats: Seats = { fit: 1, at: new Map() }
  let stale = true

  /** Sizes are read only when something changed: reading them in every frame is slow. */
  function refresh(shown: number[], room: Room, named: boolean) {
    if (!stale) return
    for (const i of shown) measure(labels[i]!, boxes[i]!, named)
    seats = seatsFor({ mind, lit, hub, boxes }, room)
    stale = false
  }
  /** Pushes each neuron to its seat, that follows the zoom and the move of the view. */
  function sit(view: View) {
    const { wide, high, zoom, panX, panY } = view
    const pixel = pixelAt(view, zoom) * view.far
    for (const [i, [x, y]] of seats.at) {
      pushes[i]![0] = wide / 2 + (x - wide / 2) * zoom - panX / pixel - boxes[i]!.x
      pushes[i]![1] = high / 2 + (y - high / 2) * zoom + panY / pixel - boxes[i]!.y
    }
  }
  function place(i: number, unit: number, share: number) {
    const { x, y, near, scale } = boxes[i]!
    const [pushX, pushY] = pushes[i]!
    const moved = shift[i]!
    const { style } = labels[i]!
    moved.x += (pushX * unit - moved.x) * share
    moved.y += (-pushY * unit - moved.y) * share
    style.transform = `translate(${(x + moved.x / unit).toFixed(1)}px, ${(y - moved.y / unit).toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`
    style.zIndex = String(Math.round(near * 100))
    style.setProperty('--near', Math.max(0.2, Math.min(1, near * 1.15)).toFixed(2))
  }
  return {
    choose(chosen: Set<number>, middle?: number) {
      lit = chosen
      hub = middle
      stale = true
    },
    /** The sizes or the room changed. */
    forget() {
      stale = true
    },
    /** The middle of the lit neurons on the screen. */
    middle() {
      const all = [...lit].map((i) => boxes[i]!)
      if (!all.length) return
      const mean = (of: 'x' | 'y') => all.reduce((sum, box) => sum + box[of], 0) / all.length
      return { x: mean('x'), y: mean('y') }
    },
    /** Where each neuron is, before any push. */
    project(turn: Euler, camera: PerspectiveCamera, { wide, high, zoom }: View) {
      places.forEach((at, i) => {
        const box = boxes[i]!
        spot.copy(at).applyEuler(turn)
        box.near = (spot.z + 1.2) / 2.4
        spot.project(camera)
        box.x = ((spot.x + 1) * wide) / 2
        box.y = ((1 - spot.y) * high) / 2
        box.scale = (lit.has(i) ? seats.fit : 0.7 + box.near * 0.35) * Math.min(1.7, zoom ** 0.4)
      })
    },
    /** Pushes the neurons to read away from each other, names included. */
    spread(view: View, head: number, rounds: number) {
      const shown = lit.size ? [...lit] : everyone
      const room = { wide: view.wide, high: view.high, head }
      pushes.forEach((push, i) => {
        const keep = !lit.size || lit.has(i) ? 0.94 : 0.8
        push[0] *= keep
        push[1] *= keep
      })
      refresh(shown, room, lit.size > 0 || view.zoomTo >= CLOSE)
      if (seats.at.size) return sit(view)
      const pick = <T>(of: T[]) => shown.map((i) => of[i]!)
      keepApart(pick(boxes), pick(pushes), room, rounds)
    },
    /** Moves the labels a part of the way, and the ends of the fibres with them. */
    write(view: View, share: number) {
      const unit = pixelAt(view, view.zoom)
      labels.forEach((_, i) => place(i, unit, share))
    },
  }
}
