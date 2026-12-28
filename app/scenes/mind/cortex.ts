// The shape of the brain, point by point. Numbers only, no drawing.
export interface Shape {
  /** x, y, z of each point, one after the other. */
  at: number[]
  /** How deep in a fold each point is, from 0 to 1. */
  fold: number[]
}
const GOLDEN_ANGLE = 2.399963

/** Point `i` of `total`, spread evenly on a ball. */
function onBall(i: number, total: number): [x: number, y: number, z: number] {
  const y = 1 - (2 * (i + 0.5)) / total
  const radius = Math.sqrt(1 - y * y)
  const turn = i * GOLDEN_ANGLE
  return [Math.cos(turn) * radius, y, Math.sin(turn) * radius]
}

/** One point of the surface for a direction: two hemispheres, their folds, a flat base. */
function cortexAt(x: number, y: number, z: number) {
  const fold =
    1 -
    Math.abs(
      Math.sin(6.2 * x + 2.3 * Math.sin(3.4 * y + 1.7 * z)) * Math.cos(5.4 * y + 2.1 * Math.sin(4.1 * z + 1.3 * x)),
    )
  const grow = 0.95 + 0.075 * fold
  const at: [number, number, number] = [x * BRAIN[0] * grow, y * BRAIN[1] * grow, z * BRAIN[2] * grow]
  at[2] *= 1 - 0.2 * Math.max(0, -x)
  if (at[1] < -0.4) at[1] = -0.4 + (at[1] + 0.4) * 0.5
  const split = Math.max(0, 1 - Math.abs(at[2]) / 0.13)
  if (y > -0.1) {
    at[1] -= split * 0.17
    at[0] *= 1 - split * 0.05
  }
  return { at, fold: fold * (1 - split * 0.8) }
}

function addCortex({ at, fold }: Shape) {
  for (let i = 0; i < 15000; i++) {
    const point = cortexAt(...onBall(i, 15000))
    at.push(...point.at)
    fold.push(point.fold)
  }
}
/** The small brain at the back, in fine stripes. */
function addCerebellum({ at, fold }: Shape) {
  for (let i = 0; i < 2200; i++) {
    const [x, y, z] = onBall(i, 2200)
    at.push(0.98 + x * 0.46, -0.78 + y * 0.27, z * 0.58)
    fold.push(0.5 + 0.5 * Math.sin(y * 38))
  }
}
function addStem({ at, fold }: Shape) {
  for (let i = 0; i < 700; i++) {
    const down = i / 700
    const turn = i * GOLDEN_ANGLE
    const radius = 0.17 - 0.06 * down
    at.push(0.46 + 0.16 * down + Math.cos(turn) * radius, -0.6 - 0.75 * down, Math.sin(turn) * radius)
    fold.push(0.45 * (1 - down))
  }
}

export function brainShape() {
  const shape: Shape = { at: [], fold: [] }
  addCortex(shape)
  addCerebellum(shape)
  addStem(shape)
  return shape
}
