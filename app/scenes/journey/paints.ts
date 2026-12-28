// The materials the whole scene shares, and the one way to add a mesh.
import {
  Color,
  DoubleSide,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three'

export const ORANGE = new Color('#ff6a13')
export const BLUE = new Color('#2f7cf6')

export function createPaints() {
  return {
    white: new MeshStandardMaterial({ roughness: 0.55, side: DoubleSide }),
    stone: new MeshStandardMaterial({ roughness: 0.6 }),
    ink: new MeshStandardMaterial({ roughness: 0.5 }),
    orange: new MeshPhysicalMaterial({ color: ORANGE, roughness: 0.3, clearcoat: 1 }),
    blue: new MeshPhysicalMaterial({ color: BLUE, roughness: 0.25, clearcoat: 1 }),
    glass: new MeshPhysicalMaterial({
      color: '#cfe2ff',
      roughness: 0.08,
      transparent: true,
      opacity: 0.55,
      metalness: 0.1,
      clearcoat: 1,
    }),
  }
}
export type Paints = ReturnType<typeof createPaints>

export function dressPaints({ white, stone, ink, orange, blue }: Paints, night: boolean) {
  white.color.set(night ? '#8f9cc0' : '#eceff6')
  stone.color.set(night ? '#5d6b92' : '#b9c4d8')
  ink.color.set(night ? '#c4cee8' : '#2b3a5c')
  for (const paint of [orange, blue]) {
    paint.emissive.copy(paint.color)
    paint.emissiveIntensity = night ? 0.45 : 0.06
  }
}

export function add(
  parent: Object3D,
  geometry: BufferGeometry,
  material: Material,
  [x, y, z]: readonly [x: number, y: number, z: number] = [0, 0, 0],
) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
