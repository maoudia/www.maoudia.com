import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE } from '../canvas/tones'
import { mixOf, type Kit } from './kit'

/** Six steps, from the person to the agent. Symbiose is already at the top. */
export function buildSteps({ art, ball, put, skin, symbiose }: Kit) {
  for (let i = 0; i < 6; i++) {
    const high = 0.16 + i * 0.15
    put(new RoundedBoxGeometry(0.3, high, 0.6, 5, 0.045), skin(mixOf(i / 5)), [-0.82 + i * 0.32, -0.62 + high / 2, 0])
  }
  symbiose(0.56, [0.78, 0.58, 0.1])
  ball(0.085, ORANGE, [-0.5, -0.22, 0.12])
  ball(0.05, BLUE, [0.14, 0.24, 0.1])
  ball(0.03, ORANGE, [0.38, 0.52, 0])
  art.rotation.set(0.3, -0.42, 0)
  art.scale.setScalar(0.88)
}
