import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

const SIDE = 0.34
/** The pieces that are still on their way: where they belong, and how far they are. */
const FLYING: Record<string, readonly [number, number, number]> = {
  '111': [0.16, 0.24, 0.16],
  '011': [-0.26, 0.16, 0.06],
  '110': [0.3, 0.1, -0.1],
}
const COLORS = [ORANGE, BLUE, '#ffb78a', '#c9deff']
/** A block of 27 pieces that is being put together, with Symbiose in front. */
export function buildCubes({ art, ball, put, skin, symbiose }: Kit) {
  const skins = COLORS.map((color) => skin(color))
  const piece = new RoundedBoxGeometry(SIDE * 0.94, SIDE * 0.94, SIDE * 0.94, 4, 0.04)
  for (let i = 0; i < 27; i++) {
    const [x, y, z] = [Math.floor(i / 9) - 1, (Math.floor(i / 3) % 3) - 1, (i % 3) - 1]
    const [dx, dy, dz] = FLYING[`${x}${y}${z}`] ?? [0, 0, 0]
    const mesh = put(piece, skins[(x * 2 + y * 3 + z + 9) % 4]!, [x * SIDE + dx, y * SIDE + dy, z * SIDE + dz])
    mesh.rotation.set(dy, dx, dz)
  }
  art.rotation.set(0.5, -0.68, 0)
  art.scale.setScalar(0.92)
  symbiose(0.56, [-0.12, 0, 1.05]).rotation.set(-0.5, 0.68, 0, 'YXZ')
  ball(0.05, ORANGE, [-0.85, 0.35, 0.3])
  ball(0.035, BLUE, [0.8, -0.5, 0.5])
}
