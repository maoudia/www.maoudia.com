// The road one sees: a white slab with an orange edge and a blue edge.
import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  TubeGeometry,
  Vector3,
  type Material,
  type Scene,
} from 'three'
import { add, type Paints } from './paints'
import type { Road } from './road'
import { HALF } from './rules'

/** The corners of the slab, seen from its end: across, then up. */
const CORNERS = [
  [-HALF, 0],
  [HALF, 0],
  [HALF, -0.7],
  [-HALF, -0.7],
] as const

/** Two triangles per side, between this ring of corners and the one before. */
function ringFaces(ring: number) {
  const first = (ring - 1) * 4
  return CORNERS.flatMap((_, k) => {
    const a = first + k
    const b = first + ((k + 1) % 4)
    return [a, b, a + 4, b, b + 4, a + 4]
  })
}
function slab(road: Road) {
  const steps = Math.round(road.length)
  const vertices: number[] = []
  const faces: number[] = []
  for (let i = 0; i <= steps; i++) {
    const { at, side } = road.frame((i / steps) * road.length)
    for (const [across, up] of CORNERS) vertices.push(at.x + side.x * across, at.y + up, at.z + side.z * across)
    if (i) faces.push(...ringFaces(i))
  }
  const smooth = new BufferGeometry()
  smooth.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  smooth.setIndex(faces)
  const flat = smooth.toNonIndexed()
  flat.computeVertexNormals()
  smooth.dispose()
  return flat
}
function edge(road: Road, across: number) {
  const line = Array.from({ length: Math.round(road.length / 3) }, (_, i) => {
    const { at, side } = road.frame(i * 3)
    return new Vector3(at.x + side.x * across, at.y + 0.12, at.z + side.z * across)
  })
  return new TubeGeometry(new CatmullRomCurve3(line), line.length * 3, 0.17, 10)
}

export function drawRoad(scene: Scene, road: Road, paints: Paints) {
  add(scene, slab(road), paints.white).castShadow = false
  const edges: [number, Material][] = [
    [-HALF, paints.orange],
    [HALF, paints.blue],
  ]
  for (const [across, paint] of edges) add(scene, edge(road, across), paint)
}
