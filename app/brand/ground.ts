// The backgrounds of the themes, as SVG: the same shapes for the picture, for the vector and for the small squares to choose from.
import type { Pattern, Theme } from '../../shared/content/brand.ts'
import type { Sides } from './layers.ts'

const n = (value: number) => +value.toFixed(1)

function fade([first, second, third]: Theme['colors']) {
  return `<defs><linearGradient id="fade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${first}"/><stop offset=".55" stop-color="${second}"/><stop offset="1" stop-color="${third}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#fade)"/>`
}
function glow({ w, h }: Sides, [, second, third]: Theme['colors']) {
  const long = Math.max(w, h)
  const light = (id: string, color: string) =>
    `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
  const spot = (id: string, x: number, y: number, r: number) =>
    `<circle cx="${n(w * x)}" cy="${n(h * y)}" r="${n(long * r)}" fill="url(#${id})"/>`
  return `<defs>${light('glow-a', second)}${light('glow-b', third)}</defs>${spot('glow-a', 0.1, 0, 0.55)}${spot('glow-b', 0.95, 1, 0.5)}`
}
function dots({ w, h }: Sides, [, second]: Theme['colors']) {
  const step = Math.min(w, h) / 14
  return `<defs><pattern id="dots" width="${n(step)}" height="${n(step)}" patternUnits="userSpaceOnUse"><circle cx="${n(step / 2)}" cy="${n(step / 2)}" r="${n(step * 0.17)}" fill="${second}"/></pattern></defs><rect width="100%" height="100%" fill="url(#dots)"/>`
}
function grid({ w, h }: Sides, [, second]: Theme['colors']) {
  const step = Math.min(w, h) / 9
  return `<defs><pattern id="grid" width="${n(step)}" height="${n(step)}" patternUnits="userSpaceOnUse"><path d="M${n(step)} 0H0V${n(step)}" fill="none" stroke="${second}" stroke-width="${n(Math.max(1, step * 0.035))}"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/>`
}
function waves({ w, h }: Sides, [, second, third]: Theme['colors']) {
  const wave = (top: number, color: string, turn: number) => {
    const points = Array.from({ length: 25 }, (_, i) => {
      const y = h * (top + 0.09 * Math.sin((i / 24) * Math.PI * 2.4 + turn))
      return `${n((w * i) / 24)} ${n(y)}`
    })
    return `<path d="M${points.join('L')}V${n(h)}H0z" fill="${color}"/>`
  }
  return wave(0.62, third, 0.4) + wave(0.8, second, 2.4)
}
/** The circles of the sign, one inside the other, from a corner. */
function rings({ w, h }: Sides, [, second, third]: Theme['colors']) {
  const step = Math.min(w, h) * 0.24
  const from = (x: number, y: number, color: string) =>
    [1, 2, 3, 4]
      .map(
        (i) =>
          `<circle cx="${n(w * x)}" cy="${n(h * y)}" r="${n(step * i)}" fill="none" stroke="${color}" stroke-width="${n(step * 0.3)}"/>`,
      )
      .join('')
  return from(1, 0, second) + from(0, 1, third)
}

export function groundShapes({ colors }: Theme, pattern: Pattern, size: Sides) {
  const more = {
    plain: () => '',
    fade: () => fade(colors),
    glow: () => glow(size, colors),
    dots: () => dots(size, colors),
    waves: () => waves(size, colors),
    grid: () => grid(size, colors),
    rings: () => rings(size, colors),
  }[pattern]()
  return `<rect width="${n(size.w)}" height="${n(size.h)}" fill="${colors[0]}"/>${more}`
}
export const svgBox = ({ w, h }: Sides, inside: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`
export const svgUrl = (source: string) => `data:image/svg+xml,${encodeURIComponent(source)}`
