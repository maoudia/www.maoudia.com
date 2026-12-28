// The few gestures that build the whole factory.
import { BoxGeometry, InstancedMesh, Mesh, Object3D, type BufferGeometry, type Material } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Spot } from './layout'
import type { Materials } from './materials'

export function add(to: Object3D, shape: BufferGeometry, material: Material, at: Spot = [0, 0, 0]) {
  const mesh = new Mesh(shape, material)
  mesh.position.set(...at)
  mesh.castShadow = mesh.receiveShadow = true
  to.add(mesh)
  return mesh
}

interface Copies {
  spots: Spot[]
  /** Around x, in radians. */
  turn?: number
}
/** Many copies of one shape, in one draw. */
export function addMany(to: Object3D, shape: BufferGeometry, material: Material, { spots, turn = 0 }: Copies) {
  const mesh = new InstancedMesh(shape, material, spots.length)
  const one = new Object3D()
  one.rotation.x = turn
  spots.forEach((spot, i) => {
    one.position.set(...spot)
    one.updateMatrix()
    mesh.setMatrixAt(i, one.matrix)
  })
  mesh.castShadow = mesh.receiveShadow = true
  to.add(mesh)
  return mesh
}

/** A wooden crate with an orange strap. It stands on `at`. */
export function addCrate(to: Object3D, { wood, orange }: Materials, [x, y, z]: Spot, size = 0.72) {
  add(to, new RoundedBoxGeometry(size, size, size, 2, 0.05), wood, [x, y + size / 2, z])
  add(to, new BoxGeometry(size + 0.02, 0.1, size + 0.02), orange, [x, y + size / 2, z])
}
