// The end of the road: a gate that only the person can open, and what waits behind it.
import { CylinderGeometry, Group, TorusGeometry, type Scene } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { add, type Paints } from './paints'
import type { Road } from './road'

/** A ring and two doors. */
export function createGate(scene: Scene, road: Road, paints: Paints) {
  const { at, ahead } = road.frame(road.last)
  const gate = new Group()
  gate.position.copy(at)
  gate.lookAt(at.clone().add(ahead))
  scene.add(gate)
  add(gate, new TorusGeometry(5.4, 0.7, 32, 120), paints.orange, [0, 1.6, 0]).castShadow = false
  const doors = [-1, 1].map((way) => ({
    way,
    door: add(gate, new RoundedBoxGeometry(4.4, 6.4, 0.35, 4, 0.16), paints.glass, [way * 2.25, 2.7, 0]),
  }))
  return {
    at,
    /** `opened` goes from 0 to 1. */
    draw(opened: number) {
      const swing = 1 - (1 - opened) ** 3
      for (const { door, way } of doors) {
        door.position.x = way * (2.25 + swing * 4.6)
        door.scale.setScalar(1 - swing * 0.55)
      }
    },
  }
}

/** Beyond the gate: a square under the sky. The face of the site waits there, drawn over the scene by JourneyGame. */
export function createSquare(scene: Scene, road: Road, paints: Paints, sentence: string[]) {
  const { at, ahead } = road.frame(road.length)
  const high = at.y + 7.5
  add(scene, new CylinderGeometry(11, 9.6, 1.4, 96), paints.white, [
    at.x + ahead.x * 11,
    at.y - 0.75,
    at.z + ahead.z * 11,
  ])
  const finale = createFinale(sentence)
  const { position } = finale.group
  position
    .copy(at)
    .addScaledVector(ahead, 13)
    .addScaledVector(ahead, 12)
    .setY(high + 11)
  finale.group.lookAt(at.x, position.y, at.z)
  scene.add(finale.group)
  return { at, ahead, high, finale }
}
export type Square = ReturnType<typeof createSquare>
