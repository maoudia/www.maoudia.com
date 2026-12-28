// The table with its legs, the chair and the bag.
import { CylinderGeometry, Group, SphereGeometry, TorusGeometry, type Scene } from 'three'
import { add, box, type Materials, type Place } from './parts'
import { legAt } from './rules'

export function buildTable(place: Place, { wood, black, dark }: Materials) {
  const table = place('desk', [0, 0, 0])
  add(table, box(8.4, 0.18, 4, 0.09), wood, [0, -0.09, 0])
  add(table, box(0.42, 0.1, 0.14, 0.04), black, [2.9, -0.22, 1.86])
  add(table, box(6.9, 0.12, 0.34, 0.04), dark, [0, -0.24, 0])
}

/** Each leg is a telescope: a fixed foot, a middle part that rises half way, and an inner part that always holds the top. */
export function buildLegs(scene: Scene, { dark, steel }: Materials) {
  const legs = [-3.3, 3.3].map((x) => {
    const foot = new Group()
    foot.userData.id = 'desk'
    scene.add(foot)
    add(foot, box(0.36, 0.14, 3.1, 0.07), dark, [x, 0.07, 0])
    add(foot, box(0.36, 1.9, 0.36, 0.06), dark, [x, 1.05, 0])
    return {
      middle: add(foot, box(0.3, 1, 0.3, 0.05), steel, [x, 1.6, 0]),
      inner: add(foot, box(0.23, 1, 0.23, 0.04), dark, [x, 2, 0]),
    }
  })
  /** Stretches the legs for a desk that is `up`, from 0 to 1. */
  return (up: number) => {
    const long = legAt(up)
    for (const leg of legs)
      for (const part of ['middle', 'inner'] as const) {
        leg[part].scale.y = long[part].height
        leg[part].position.y = long[part].y
      }
  }
}

function buildSeat(chair: Group, { black, dark, steel, orange }: Materials) {
  for (let i = 0; i < 5; i++) {
    const turn = (i / 5) * Math.PI * 2
    add(chair, box(0.16, 0.12, 1.05, 0.05), black, [Math.sin(turn) * 0.52, 0.24, Math.cos(turn) * 0.52]).rotation.y =
      turn
    add(chair, new SphereGeometry(0.13, 16, 12), dark, [Math.sin(turn), 0.13, Math.cos(turn)])
  }
  add(chair, new CylinderGeometry(0.1, 0.13, 1, 20), steel, [0, 0.75, 0])
  add(chair, box(2, 0.42, 1.9, 0.2), dark, [0, 1.42, 0])
  add(chair, box(1.1, 0.12, 1.5, 0.05), orange, [0, 1.6, 0.02])
}
export function buildChair(place: Place, materials: Materials) {
  const { black, dark, orange } = materials
  const chair = place('chair', [1.5, 0, 3.7], 0.5)
  buildSeat(chair, materials)
  const back = new Group()
  back.position.set(0, 1.55, 0.86)
  back.rotation.x = 0.16
  chair.add(back)
  add(back, box(1.8, 3.1, 0.38, 0.19), dark, [0, 1.55, 0])
  add(back, box(0.9, 2.5, 0.12, 0.05), orange, [0, 1.5, 0.17])
  add(back, box(0.9, 0.44, 0.2, 0.1), black, [0, 2.55, -0.2])
  for (const side of [-1, 1]) {
    add(chair, box(0.14, 0.75, 0.2, 0.05), black, [side * 1.05, 1.85, 0.05])
    add(chair, box(0.32, 0.12, 1.05, 0.06), black, [side * 1.05, 2.25, -0.05])
  }
}

export function buildBag(place: Place, { dark, black, orange }: Materials) {
  const bag = place('bag', [-4.75, 0, 1.7], 0.55)
  add(bag, box(1.45, 2.2, 0.75, 0.3), dark, [0, 1.12, 0])
  add(bag, box(1.15, 0.95, 0.24, 0.12), black, [0, 0.72, 0.42])
  add(bag, box(0.95, 0.07, 0.05, 0.02), orange, [0, 1.36, 0.4])
  add(bag, new TorusGeometry(0.2, 0.045, 12, 24, Math.PI), black, [0, 2.2, 0])
}
