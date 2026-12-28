// Each value of the face follows its target like a spring, so that nothing starts or stops at once.

/** One step of a spring: the new place and the new speed. Cut in short steps, because a stiff spring explodes on a long one, and a sleeping face draws only 12 images a second. */
// eslint-disable-next-line max-params -- six plain numbers, and scripts/guide.test.mjs calls it this way
export function springStep(
  x: number,
  v: number,
  target: number,
  stiff: number,
  dt: number,
  damp: number,
): [number, number] {
  const parts = Math.max(1, Math.ceil(dt * stiff * 2))
  const short = dt / parts
  for (let i = 0; i < parts; i++) {
    v += ((target - x) * stiff * stiff - 2 * damp * stiff * v) * short
    x += v * short
  }
  return [x, v]
}

export function createSprings() {
  const place: Record<string, number> = {}
  const speed: Record<string, number> = {}
  let step = 0
  return {
    /** The springs move by `dt` seconds in this image. */
    start(dt: number) {
      step = dt
    },
    /** Moves one spring towards its target. A new one starts there. */
    pull(name: string, target: number, stiff: number, damp = 0.82) {
      const [now, fast] = springStep(place[name] ?? target, speed[name] ?? 0, target, stiff, step, damp)
      place[name] = now
      speed[name] = fast
      return now
    },
    speedOf: (name: string) => speed[name] ?? 0,
  }
}
export type Springs = ReturnType<typeof createSprings>
