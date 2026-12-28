import type { Arrangement } from './layouts'

/** What the reader does. The pointer writes it, each frame reads it. */
export interface Reading {
  mode: Arrangement
  /** The open book and the one under the mouse, or -1. */
  picked: number
  over: number
  /** How far the reader turned the library. */
  spin: number
  held: boolean
  /** Where the pointer is on the canvas, from -1 to 1. */
  lookX: number
  lookY: number
  /** The zoom: 1 shows everything. */
  near: number
}
export const newReading = (): Reading => ({
  mode: 'shelf',
  picked: -1,
  over: -1,
  spin: 0,
  held: false,
  lookX: 0,
  lookY: 0,
  near: 1,
})
