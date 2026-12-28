// Where things are and how they move. Numbers only, no drawing.
import type { Spot } from './parts'

export const KEYS = 75
const ROW = 15
export const keyAt = (i: number): Spot => [-1.03 + (i % ROW) * 0.147, 0.115, -0.29 + Math.floor(i / ROW) * 0.145]
/** Between the two colours, from 0 to 1. */
export const keyWarmth = (i: number, time: number) =>
  0.5 + 0.5 * Math.sin((i % ROW) * 0.42 + Math.floor(i / ROW) * 0.5 - time * 1.6)

/** The height of the top. `up` goes from 0, for a person who sits, to 1. */
export const topAt = (up: number) => 2.95 + up * 1.75
export function legAt(up: number) {
  const low = 1.1
  const between = (high: number) => ({ height: high - low, y: (high + low) / 2 })
  return { middle: between(2.05 + up * 0.95), inner: between(topAt(up) - 0.2) }
}

/** The chosen object jumps for a moment. `age` is in seconds. */
export const jumpAt = (age: number) => (age < 0.9 ? Math.abs(Math.sin(age * 7)) * 0.3 * (1 - age / 0.9) : 0)

/** The camera never goes behind the desk. */
export const within = (turn: number) => Math.min(1.15, Math.max(-1.15, turn))
/** A part of the way to a goal, the same at any speed of drawing. */
export const towards = (from: number, to: number, rate: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-dt * rate))
