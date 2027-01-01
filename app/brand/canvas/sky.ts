import type { Dress } from '../dress'
import type { Sides } from '../layers'
import { clearOf, tonesOf } from './tones'

type Pen = CanvasRenderingContext2D
interface Glow {
  x: number
  y: number
  radius: number
  color: string
}

function shine(pen: Pen, w: number, h: number, { x, y, radius, color }: Glow) {
  const light = pen.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(1, clearOf(color))
  pen.fillStyle = light
  pen.fillRect(0, 0, w, h)
}

/** Paper: dots of ink that get smaller, like a print. */
function inkDots(pen: Pen, w: number, h: number, color: string) {
  const long = Math.max(w, h)
  const step = Math.max(6, Math.min(w, h) / 26)
  const dot = (left: number, top: number) => {
    const radius = step * 0.42 * Math.max(0, 1 - Math.hypot(left / long, (h - top) / long) * 1.25)
    if (radius <= 0.4) return
    pen.beginPath()
    pen.arc(left, top, radius, 0, 7)
    pen.fill()
  }
  pen.fillStyle = color
  for (let y = 0; y * step < h + step; y++)
    for (let x = 0; x * step < w + step; x++) dot((x + (y % 2) / 2) * step, y * step)
}

/** A theme, and its background once it is loaded. */
export interface Backdrop {
  dress?: Dress
  ground?: HTMLImageElement
}
/** Fills the picture with the sky of a look, or with the background of a theme, and gives its colours. */
export function drawSky(pen: Pen, { w, h }: Sides, look: Look, { dress, ground }: Backdrop = {}) {
  const tones = tonesOf(look, dress)
  if (ground) {
    pen.drawImage(ground, 0, 0, w, h)
    return tones
  }
  const [first, second, third] = tones.sky
  const long = Math.max(w, h)
  pen.fillStyle = tones.ground
  pen.fillRect(0, 0, w, h)
  if (look.material === 'glass') {
    shine(pen, w, h, { x: w * 0.12, y: h * 0.05, radius: long * 0.55, color: first })
    shine(pen, w, h, { x: w * 0.95, y: h * 0.9, radius: long * 0.5, color: second })
    shine(pen, w, h, { x: w * 0.5, y: h * 1.25, radius: long * 0.45, color: third })
  } else if (look.material === 'soft') {
    pen.globalAlpha = 0.55
    shine(pen, w, h, { x: w * (0.5 + tones.sx * 0.5), y: -h * 0.2, radius: long * 0.7, color: second })
    pen.globalAlpha = 1
  } else inkDots(pen, w, h, first)
  return tones
}
