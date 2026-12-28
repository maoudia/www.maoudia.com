import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

/** The person and Symbiose, in front of their two tiles. */
export function buildDuo({ art, ball, person, put, skin, symbiose }: Kit) {
  const tile = new RoundedBoxGeometry(1.06, 1.06, 0.12, 8, 0.055)
  const warm = put(tile, skin(ORANGE), [-0.3, -0.13, -0.3])
  const cold = put(tile, skin(BLUE), [0.42, -0.06, -0.55])
  warm.rotation.z = 0.09
  cold.rotation.z = -0.16
  person(1.28, [-0.28, -0.03, 0.05])
  symbiose(0.72, [0.62, -0.16, 0.25])
  ball(0.07, ORANGE, [1.06, 0.42, -0.2])
  ball(0.045, BLUE, [-0.98, 0.42, 0])
  ball(0.03, ORANGE, [0.42, 0.66, 0])
  art.rotation.y = 0.12
}
