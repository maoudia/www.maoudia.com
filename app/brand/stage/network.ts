import { LineCurve3, TubeGeometry, Vector3 } from 'three'
import { mixOf, type Kit } from './kit'

/** Where each one stands, and its size. Symbiose is in the middle. */
const NODES = [
  [-0.95, 0.3, -0.1, 0.11],
  [-0.78, -0.36, 0.1, 0.14],
  [-0.42, 0.52, -0.2, 0.08],
  [-0.3, -0.55, -0.1, 0.07],
  [0.28, 0.58, -0.1, 0.1],
  [0.34, -0.52, 0.1, 0.12],
  [0.8, 0.38, 0.05, 0.13],
  [0.98, -0.2, -0.1, 0.09],
  [0, 0, 0, 0],
] as const
const LINKS = [
  [0, 8],
  [1, 8],
  [2, 8],
  [3, 8],
  [4, 8],
  [5, 8],
  [6, 8],
  [7, 8],
  [0, 2],
  [0, 1],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 6],
  [6, 7],
  [5, 7],
] as const
/** People, tools and agents, linked to each other. */
export function buildNetwork({ art, ball, put, skin, symbiose }: Kit) {
  const places = NODES.map(([x, y, z]) => new Vector3(x, y, z))
  const colorAt = (x: number) => mixOf((x + 1) / 2)
  for (const [from, to] of LINKS) {
    const [a, b] = [places[from]!, places[to]!]
    put(new TubeGeometry(new LineCurve3(a, b), 1, 0.013, 10), skin(colorAt((a.x + b.x) / 2)))
  }
  for (const [x, y, z, size] of NODES) if (size) ball(size, colorAt(x), [x, y, z])
  symbiose(0.66, [0, 0, 0.3])
  art.rotation.y = 0.14
}
