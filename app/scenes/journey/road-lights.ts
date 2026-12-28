// The road lights up behind the ball: dashes in the middle, lamps on the sides, and an arch at each stop.
import {
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Scene,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { add, BLUE, ORANGE, type Paints } from './paints'
import type { Road } from './road'
import { HALF } from './rules'

const OFF = new Color('#9fb0cf')
/** The distance between two dashes, and between two pairs of lamps. */
const DASH = 2.6
const LAMP = 8

/** A row of small lights, all off. */
function row(scene: Scene, geometry: BufferGeometry, total: number) {
  const material = new MeshStandardMaterial({ roughness: 0.4, emissive: 'white', emissiveIntensity: 0.12 })
  const mesh = new InstancedMesh(geometry, material, total)
  for (let i = 0; i < total; i++) mesh.setColorAt(i, OFF)
  mesh.frustumCulled = false
  scene.add(mesh)
  return mesh
}
function layDashes(dashes: InstancedMesh, road: Road) {
  const spot = new Object3D()
  for (let i = 0; i < dashes.count; i++) {
    const { at, ahead } = road.frame(i * DASH)
    spot.position.set(at.x, at.y + 0.03, at.z)
    spot.lookAt(
      at
        .clone()
        .add(ahead)
        .setY(at.y + 0.03 + ahead.y),
    )
    spot.updateMatrix()
    dashes.setMatrixAt(i, spot.matrix)
  }
}
function standLamps(lamps: InstancedMesh, posts: InstancedMesh, road: Road) {
  const spot = new Object3D()
  for (let i = 0; i < lamps.count; i++) {
    const { at, side } = road.frame(Math.floor(i / 2) * LAMP + 3)
    const across = (i % 2 ? 1 : -1) * (HALF + 0.75)
    spot.position.set(at.x + side.x * across, at.y + 1.75, at.z + side.z * across)
    spot.updateMatrix()
    lamps.setMatrixAt(i, spot.matrix)
    spot.position.y -= 0.95
    spot.updateMatrix()
    posts.setMatrixAt(i, spot.matrix)
  }
}
/** One arch a little before each stop, but the first and the last. */
function raiseArches(scene: Scene, road: Road) {
  return road.at.slice(1, -1).map((stop, i) => {
    const along = stop - 9
    const { at, ahead } = road.frame(along)
    const paint = new MeshPhysicalMaterial({
      color: OFF,
      roughness: 0.3,
      clearcoat: 1,
      emissive: OFF,
      emissiveIntensity: 0.05,
    })
    const arch = new Group()
    arch.position.copy(at)
    arch.lookAt(at.clone().add(ahead))
    add(arch, new TorusGeometry(4.7, 0.16, 16, 90, Math.PI), paint)
    scene.add(arch)
    return { along, paint, on: false, color: i % 2 ? BLUE : ORANGE }
  })
}
/** Turns on the lights after `lit`, up to `target`. Gives the last one that is on. */
function lightUp(mesh: InstancedMesh, lit: number, target: number) {
  const until = Math.min(target, mesh.count - 1)
  if (until <= lit) return lit
  for (let i = lit + 1; i <= until; i++) mesh.setColorAt(i, i % 2 ? BLUE : ORANGE)
  mesh.instanceColor!.needsUpdate = true
  return until
}

export function createRoadLights(scene: Scene, road: Road, { stone }: Paints) {
  const dashes = row(scene, new RoundedBoxGeometry(0.22, 0.08, 1.35, 2, 0.04), Math.floor(road.length / DASH))
  const lamps = row(scene, new SphereGeometry(0.3, 20, 14), Math.floor(road.length / LAMP) * 2)
  const posts = new InstancedMesh(new CylinderGeometry(0.05, 0.08, 1.7, 8), stone, lamps.count)
  posts.frustumCulled = false
  scene.add(posts)
  layDashes(dashes, road)
  standLamps(lamps, posts, road)
  const arches = raiseArches(scene, road)
  let dash = -1
  let lamp = -1
  /** What is behind the ball is on, for good. */
  return (along: number) => {
    dash = lightUp(dashes, dash, Math.floor(along / DASH))
    lamp = lightUp(lamps, lamp, Math.floor((along - 3) / LAMP) * 2 + 1)
    for (const arch of arches) {
      if (arch.on || along <= arch.along) continue
      arch.on = true
      arch.paint.color.copy(arch.color)
      arch.paint.emissive.copy(arch.color)
      arch.paint.emissiveIntensity = 0.5
    }
  }
}
