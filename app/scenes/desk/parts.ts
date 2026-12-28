// The few gestures and materials that build every object of the desk.
import {
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type Spot = [x: number, y: number, z: number]
export const QUARTER = Math.PI / 2

export function createMaterials() {
  const flat = (color: string, roughness: number, metalness = 0) =>
    new MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 0.6 })
  return {
    wood: flat('#c98f5a', 0.55),
    dark: flat('#2b3550', 0.5),
    black: flat('#161d30', 0.45),
    steel: flat('#c3cbd9', 0.32, 0.55),
    white: flat('#f1f4fa', 0.5),
    orange: flat('#ff6a13', 0.5),
    blue: flat('#2f7cf6', 0.5),
    rug: flat('#dbe4f4', 0.95),
    clear: new MeshPhysicalMaterial({
      color: '#9fc6ff',
      roughness: 0.04,
      transparent: true,
      opacity: 0.46,
      clearcoat: 1,
      envMapIntensity: 1.4,
      depthWrite: false,
    }),
  }
}
export type Materials = ReturnType<typeof createMaterials>

/** Light goes through a clear part: it has no shadow. */
export function add(to: Object3D, shape: BufferGeometry, material: Material, at: Spot = [0, 0, 0]) {
  const mesh = new Mesh(shape, material)
  mesh.position.set(...at)
  mesh.castShadow = !material.transparent
  mesh.receiveShadow = true
  to.add(mesh)
  return mesh
}
export const box = (width: number, height: number, depth: number, round: number) =>
  new RoundedBoxGeometry(width, height, depth, 4, Math.min(round, width / 2.01, height / 2.01, depth / 2.01))

/** The objects a person can choose, by name. */
export type Things = Map<string, Group>
/** Puts a new object on the desk or on the floor. */
export type Place = (id: string, at: Spot, turn?: number) => Group
export const placeIn =
  (things: Things, to: Object3D): Place =>
  (id, at, turn = 0) => {
    const thing = new Group()
    thing.position.set(...at)
    thing.rotation.y = turn
    thing.userData.id = id
    thing.userData.y = at[1]
    to.add(thing)
    things.set(id, thing)
    return thing
  }
