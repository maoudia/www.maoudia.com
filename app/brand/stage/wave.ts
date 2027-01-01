import { Color, InstancedMesh, Matrix4, SphereGeometry } from 'three'
import { mixOf, type Kit } from './kit'

const [WIDE, DEEP] = [34, 13]
/** How high the sea is at a place. */
const swell = (x: number, z: number) => Math.sin(x * 3.1 + z * 1.4) * 0.13 + Math.sin(x * 1.3 - z * 2.2) * 0.07

/** A sea of pearls. Symbiose floats on it, calm. */
export function buildWave({ art, keep, skin, symbiose }: Kit) {
  const pearls = new InstancedMesh(keep(new SphereGeometry(0.034, 20, 14)), skin('#ffffff'), WIDE * DEEP)
  const at = new Matrix4()
  for (let i = 0; i < WIDE; i++)
    for (let k = 0; k < DEEP; k++) {
      const [x, z] = [(i / (WIDE - 1) - 0.5) * 2.5, (k / (DEEP - 1) - 0.5) * 1.15]
      pearls.setMatrixAt(i * DEEP + k, at.makeTranslation(x, swell(x, z) - 0.22, z))
      pearls.setColorAt(i * DEEP + k, new Color(mixOf(i / (WIDE - 1))))
    }
  pearls.castShadow = pearls.receiveShadow = true
  pearls.frustumCulled = false
  art.add(pearls)
  symbiose(0.66, [0.05, 0.22, 0.1]).rotation.set(-0.42, 0, 0.1, 'YXZ')
  art.rotation.x = 0.42
}
