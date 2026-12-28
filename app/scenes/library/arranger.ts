// Gives each book its place, for the arrangement the reader chose.
import type { PerspectiveCamera } from 'three'
import type { Item } from './books'
import type { createFurniture } from './furniture'
import { GALAXY_SIZE, helixPlace, helixSize, shelfPlace, shelfPlan } from './layouts'
import type { createSky } from './sky'
import type { Reading } from './state'

interface Room {
  items: Item[]
  furniture: ReturnType<typeof createFurniture>
  sky: ReturnType<typeof createSky>
  camera: PerspectiveCamera
  reading: Reading
}
function setPlace(item: Item, { x, y, z, yaw }: ReturnType<typeof helixPlace>) {
  item.at.set(x, y, z)
  item.yaw = yaw
}

export function createArranger({ items, furniture, sky, camera, reading }: Room) {
  const total = items.length
  function fillShelves() {
    const plan = shelfPlan(total, camera.aspect)
    furniture.build(plan.rows, plan.widest)
    items.forEach((item, i) => setPlace(item, shelfPlace(plan, i, total, item.tall)))
    return plan.size
  }
  function fillGalaxy() {
    sky.spread()
    return GALAXY_SIZE
  }
  const fillers = { shelf: fillShelves, galaxy: fillGalaxy, helix: () => helixSize(total, camera.aspect) }
  return {
    /** Gives the size the camera has to fit. */
    fill: () => fillers[reading.mode](),
    /** The helix turns by itself: each frame has new places. */
    twist() {
      const wide = camera.aspect > 1
      items.forEach((item, i) => setPlace(item, helixPlace(i, total, reading.spin, wide)))
      sky.joinStrands()
    },
  }
}
