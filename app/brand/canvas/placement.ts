// Where the scene and the words stand on a banner, whatever its ratio. Numbers in, numbers out.
import type { Banner, Size } from '../model'
import type { Box } from './lines'

/** Half the width of a scene, for the banners where the profile picture leaves less room. */
const HALF: Partial<Record<Banner['scene'], number>> = {
  duo: 1.1,
  loop: 1.24,
  orbit: 1.18,
  door: 0.85,
  city: 0.8,
  steps: 1.05,
  cubes: 0.85,
  network: 1.1,
  wave: 1.4,
  screen: 1,
  rings: 1.05,
}

/** The part of the banner that a network always shows. `free` is where the profile picture ends, or 0. */
interface Area extends Box {
  full: { w: number; h: number }
  wide: boolean
  free: number
  cropped: boolean
}
/** The middle of the scene, and how many pixels one unit makes. */
export interface Spot {
  x: number
  y: number
  scale: number
}
/** The sides of a scene, in pixels: what a person takes to move it. */
const sidesOf = (scene: Banner['scene'], scale: number) => ({ w: (HALF[scene] ?? 0.62) * 2 * scale, h: scale * 1.3 })

function areaOf(size: Size, w: number, h: number): Area {
  const wide = w / h > 1.25
  const [safeWidth, safeHeight] = size.safe ?? [0.93, wide ? 0.86 : 0.88]
  // The profile picture covers the left of the banner: everything that counts starts after it.
  const free = size.photo && wide ? w * (size.photo[0] + size.photo[2] + 0.02) : 0
  const high = h * safeHeight
  return {
    x: free || (w * (1 - safeWidth)) / 2,
    y: (h - high) / 2,
    w: free ? w * 0.968 - free : w * safeWidth,
    h: high,
    full: { w, h },
    wide,
    free,
    cropped: Boolean(size.safe),
  }
}

/** Symbiose looks in from the right edge. */
function shySpot({ full, wide, cropped, ...area }: Area): Spot {
  return {
    x: full.w - ((full.w - area.w) / 2) * (cropped ? 1 : 0.2) - area.h * (wide ? 0.42 : 0.2),
    y: wide ? full.h * 0.52 : area.y + area.h * 0.76,
    scale: wide ? area.h * 0.86 : area.w * 0.6,
  }
}
/** Without words: a wallpaper. On a phone, the clock keeps the top. */
function wallSpot(scene: Banner['scene'], { full, wide }: Area): Spot {
  return {
    x: full.w / 2,
    y: full.h * (wide ? 0.52 : 0.6),
    scale: Math.min(full.h * (wide ? 0.62 : 0.5), (full.w * 0.44) / (HALF[scene] ?? 0.8)),
  }
}
/** The scene on the left, the words on the right. */
function wideSpot(scene: Banner['scene'], { full, free, cropped, ...area }: Area): Spot {
  return {
    x: area.x + area.w * (free ? 0.22 : 0.26),
    y: full.h * 0.5,
    scale: Math.min(
      area.h * (cropped ? 1.05 : 0.88),
      area.w * Math.min(0.21, (free ? 0.215 : 0.235) / (HALF[scene] ?? 1)),
    ),
  }
}
const tallSpot = ({ full, ...area }: Area): Spot => ({
  x: full.w / 2,
  y: area.y + area.h * 0.73,
  scale: Math.min(area.h * 0.4, area.w * 0.47),
})
function spotOf(scene: Banner['scene'], bare: boolean, area: Area) {
  if (scene === 'shy') return shySpot(area)
  if (bare) return wallSpot(scene, area)
  return area.wide ? wideSpot(scene, area) : tallSpot(area)
}

function wordsBox(scene: Banner['scene'], { x, y, w, h, wide, free }: Area): Box {
  if (!wide) return { x, y, w, h: h * 0.44 }
  if (scene === 'shy') return { x: x + w * (free ? 0.04 : 0.18), y, w: w * (free ? 0.62 : 0.45), h }
  return { x: x + w * (free ? 0.46 : 0.5), y, w: w * (free ? 0.54 : 0.5), h }
}

export function placementOf(piece: Omit<Banner, 'look' | 'mood'>, size: Size, w: number, h: number) {
  const area = areaOf(size, w, h)
  const bare = !piece.title && !piece.line && !piece.call
  const spot = spotOf(piece.scene, bare, area)
  const part = { x: spot.x, y: spot.y, ...sidesOf(piece.scene, spot.scale) }
  return { area, bare, spot, part, box: wordsBox(piece.scene, area) }
}
