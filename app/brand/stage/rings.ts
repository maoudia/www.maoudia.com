import { TorusGeometry } from 'three'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

/** The sign of the site, large: a person in one ring, an agent in the other. */
export function buildRings({ art, ball, person, put, skin, symbiose }: Kit) {
  const ring = new TorusGeometry(0.5, 0.085, 32, 160)
  // One passes in front, then behind: they hold each other.
  put(ring, skin(ORANGE), [-0.37, 0.04, -0.12]).rotation.y = 0.22
  put(ring, skin(BLUE), [0.37, 0.04, -0.12]).rotation.y = -0.22
  person(1, [-0.4, -0.08, 0.1])
  symbiose(0.6, [0.42, 0.02, 0.2])
  ball(0.05, BLUE, [-0.98, 0.5, 0])
  ball(0.035, ORANGE, [1, -0.42, 0.1])
  art.scale.setScalar(1.05)
}
