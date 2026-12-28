// The ball of the journey: which key pushes it where, and how far a finger pulls it.
const PUSH: Record<string, { x: number; y: number }> = {
  ArrowUp: { x: 0, y: 1 },
  KeyW: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: -1 },
  KeyS: { x: 0, y: -1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
}
/** How far a finger goes for a full push, in pixels. */
const FULL_PULL = 55

export const isRoadKey = (code: string) => code in PUSH
/** The push of all the keys held together. Two opposite keys cancel each other. */
export function steeringOf(held: Iterable<string>) {
  const push = { x: 0, y: 0 }
  for (const code of held) {
    push.x += PUSH[code]!.x
    push.y += PUSH[code]!.y
  }
  return push
}
export const stickPull = (pixels: number) => Math.max(-1, Math.min(1, pixels / FULL_PULL))
