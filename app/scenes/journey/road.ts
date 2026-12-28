// The line everything follows, measured in distance from its start.
import { CatmullRomCurve3, Vector3 } from 'three'
import { depthOf, roadPoints } from './rules'

export function createRoad(count: number) {
  const points = roadPoints(count).map((point) => new Vector3(...point))
  const curve = new CatmullRomCurve3(points, false, 'centripetal')
  // The length comes before the finer steps: every distance of the scene was tuned with it.
  const length = curve.getLength()
  curve.arcLengthDivisions = 1200
  curve.updateArcLengths()

  const frame = (along: number) => {
    const u = Math.min(1, Math.max(0, along / length))
    const at = curve.getPointAt(u)
    const ahead = curve.getTangentAt(u)
    const side = new Vector3(-ahead.z, 0, ahead.x).normalize()
    return { at, ahead, side }
  }
  const pointAt = (along: number, across: number) => {
    const { at, side } = frame(along)
    return at.addScaledVector(side, across)
  }
  const nearest = (z: number) => {
    let best = 0
    let gap = Infinity
    for (let along = 0; along <= length; along += 0.5) {
      const far = Math.abs(curve.getPointAt(along / length).z - z)
      if (far < gap) {
        gap = far
        best = along
      }
    }
    return best
  }
  /** The distance of each stop. */
  const at = Array.from({ length: count }, (_, i) => nearest(depthOf(i)))
  return { length, frame, pointAt, at, last: at[count - 1]! }
}
export type Road = ReturnType<typeof createRoad>
