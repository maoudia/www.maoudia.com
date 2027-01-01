import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

/** The lines on the screen: how far from the left, how long, and their colour. */
const LINES = [
  [0, 0.62, ORANGE],
  [0.1, 0.48, '#c9deff'],
  [0.1, 0.7, BLUE],
  [0.2, 0.36, '#ffd9bd'],
  [0, 0.54, '#c9deff'],
] as const
/** A window where an idea takes shape. Symbiose looks at it with you. */
export function buildScreen({ art, ball, put, skin, symbiose }: Kit) {
  put(new RoundedBoxGeometry(1.5, 1, 0.1, 6, 0.05), skin('#0b1a45'), [0, 0.06, 0])
  put(new RoundedBoxGeometry(1.5, 0.17, 0.12, 6, 0.05), skin('#c9deff'), [0, 0.48, 0.005])
  for (const [i, color] of [ORANGE, '#ffb78a', BLUE].entries()) ball(0.032, color, [-0.64 + i * 0.1, 0.48, 0.07])
  for (const [i, [left, long, color]] of LINES.entries())
    put(new RoundedBoxGeometry(long, 0.062, 0.05, 4, 0.024), skin(color), [
      -0.62 + left + long / 2,
      0.28 - i * 0.135,
      0.07,
    ])
  put(new RoundedBoxGeometry(0.42, 0.34, 0.09, 5, 0.045), skin(ORANGE), [-0.68, -0.4, 0.3]).rotation.z = 0.12
  symbiose(0.64, [0.66, -0.3, 0.4])
  ball(0.05, BLUE, [-0.95, 0.5, 0.1])
  art.rotation.set(0.04, 0.26, 0)
}
