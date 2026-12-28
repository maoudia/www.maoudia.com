// Two clouds of small blocks: the ones that drift around the road, and the ones that burst when the gate opens.
import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Scene,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE, type Paints } from './paints'
import { driftBlock } from './rules'

const DRIFTING = 90
const SPARKS = 160

export function createDrift(scene: Scene, count: number, { white }: Paints) {
  const drift = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.2), white, DRIFTING)
  const matrix = new Matrix4()
  for (let i = 0; i < DRIFTING; i++) {
    const { at, axis, angle, size } = driftBlock(i, count)
    const turn = new Quaternion().setFromAxisAngle(new Vector3(...axis).normalize(), angle)
    drift.setMatrixAt(i, matrix.compose(new Vector3(...at), turn, new Vector3(size, size, size)))
  }
  scene.add(drift)
  return (time: number) => {
    drift.position.y = Math.sin(time * 0.25) * 1.2
  }
}

function sparkColor(i: number) {
  if (i % 3 === 0) return new Color('white')
  return i % 2 ? ORANGE : BLUE
}
export function createSparks(scene: Scene) {
  const sparks = new InstancedMesh(
    new RoundedBoxGeometry(0.34, 0.34, 0.34, 2, 0.08),
    new MeshStandardMaterial({ roughness: 0.4 }),
    SPARKS,
  )
  sparks.instanceMatrix.setUsage(DynamicDrawUsage)
  sparks.visible = false
  sparks.frustumCulled = false
  for (let i = 0; i < SPARKS; i++) sparks.setColorAt(i, sparkColor(i))
  scene.add(sparks)

  const bits: { at: Vector3; speed: Vector3 }[] = []
  const matrix = new Matrix4()
  const turn = new Quaternion()
  const axis = new Vector3()
  const size = new Vector3(1, 1, 1)
  let left = 0
  return {
    burst(from: Vector3) {
      left = 4.5
      for (let i = 0; i < SPARKS; i++)
        bits.push({
          at: from.clone(),
          speed: new Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.35, Math.random() - 0.5).multiplyScalar(17),
        })
    },
    draw(dt: number, time: number) {
      if (left <= 0) return
      left -= dt
      sparks.visible = left > 0
      bits.forEach(({ at, speed }, i) => {
        speed.y -= 9 * dt
        at.addScaledVector(speed, dt)
        turn.setFromAxisAngle(axis.set(1, i % 2, i % 3).normalize(), time * 4 + i)
        sparks.setMatrixAt(i, matrix.compose(at, turn, size))
      })
      sparks.instanceMatrix.needsUpdate = true
    },
  }
}
