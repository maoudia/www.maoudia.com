import { Object3D, TorusGeometry } from 'three'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

/** Four hoops around Symbiose, with two pearls on each. */
export function buildOrbit({ art, ball, put, skin, symbiose }: Kit) {
  for (let i = 0; i < 4; i++) {
    const radius = 0.6 + i * 0.13
    const hoop = put(new TorusGeometry(radius, 0.013 + (i % 2) * 0.006, 16, 200), skin(i % 2 ? BLUE : ORANGE))
    hoop.rotation.set(1.02 + i * 0.04, (i - 1.5) * 0.17, 0)
    for (let k = 0; k < 2; k++) {
      const bead = new Object3D()
      bead.rotation.copy(hoop.rotation)
      art.add(bead)
      const angle = i * 1.9 + k * 2.7 + 0.5
      const at = [Math.cos(angle) * radius, Math.sin(angle) * radius, 0] as const
      bead.add(ball(0.045 + (i % 3) * 0.018, k ? BLUE : ORANGE, at))
    }
  }
  symbiose(0.92, [0, 0.1, 0.3])
}
