// The shapes of MAIDAF, as SVG: the mark, the signature, and the drawings of the banners.
import { isThemed, themeOf, type Dress } from '../dress'
import { short } from './letters'

export const arts = ['mark', 'lines', 'tiles', 'plain'] as const
export type Art = (typeof arts)[number]
export const CORAL = '#ff5d3b'
export const NAVY = '#0b1033'
export const COBALT = '#2433ff'
/** The colours of a flat drawing. `mark` is the sign on the ground, or on the deep colour. */
export interface Inks {
  ground: string
  ink: string
  soft: string
  deep: string
  fresh: string
  mark: string
  dot: string
  key: string
  keyInk: string
}
const KEY = { dot: CORAL, key: CORAL, keyInk: NAVY }
export const tints = {
  blue: { ground: COBALT, ink: '#ffffff', soft: '#dfe2ff', deep: '#1822cc', fresh: '#9cf0c4', mark: '#ffffff', ...KEY },
  navy: { ground: NAVY, ink: '#ffffff', soft: '#c9cdf0', deep: COBALT, fresh: '#9cf0c4', mark: '#ffffff', ...KEY },
  light: { ground: '#f4f5ff', ink: NAVY, soft: '#3c4270', deep: '#d6dbff', fresh: COBALT, mark: COBALT, ...KEY },
  mint: { ground: '#9cf0c4', ink: NAVY, soft: '#24404a', deep: '#79dba9', fresh: COBALT, mark: NAVY, ...KEY },
} satisfies Record<string, Inks>
export type Tint = keyof typeof tints
/** The colours of the theme, or else of the tint. */
export function inksOf(tint: Tint, dress?: Dress): Inks {
  if (!isThemed(dress)) return tints[tint]
  const { colors, ink, soft, accent, key, keyInk, id } = themeOf(dress)
  const dot = id === 'coral' || id === 'person' ? '#ffffff' : CORAL
  return { ground: colors[0], ink, soft, deep: colors[1], fresh: accent, mark: ink, dot, key, keyInk }
}
const M = 'M14 46V19l18 18 18-18v27'
/** "MAIDAF" as an outline, 30 high, its feet at 47. */
const NAME = {
  w: 175.8,
  d: 'M3.14 47V17H14.09L21.91 38.59H22.14L29.77 17H40.23V47H33.32L33.73 24.45H33.23L24.55 47H18.55L10.05 24.45H9.55L9.95 47ZM43.14 47 53.32 17H64.05L74.23 47H66.23L59.05 22.73H58.32L51.14 47ZM49.18 41.36V36.45H69.27V41.36ZM77.09 47V17H84.55V47ZM93.36 47V41.09H102.05Q104.41 41.09 106 40.09Q107.59 39.09 108.39 37.09Q109.18 35.09 109.18 32.09Q109.18 29.68 108.68 27.95Q108.18 26.23 107.2 25.11Q106.23 24 104.7 23.45Q103.18 22.91 101.14 22.91H93.36V17H100.86Q106.45 17 110 18.77Q113.55 20.55 115.18 23.84Q116.82 27.14 116.82 31.73Q116.82 35.27 115.98 37.86Q115.14 40.45 113.68 42.2Q112.23 43.95 110.34 45.02Q108.45 46.09 106.39 46.55Q104.32 47 102.27 47ZM89.95 47V17H97.27V47ZM118.59 47 128.77 17H139.5L149.68 47H141.68L134.5 22.73H133.77L126.59 47ZM124.64 41.36V36.45H144.73V41.36ZM152.55 47V17H159.86V47ZM156.14 36.32V30.36H173.73V36.32ZM156.14 23.23V17H175.36V23.23Z',
}

/** The middle of a shape, and its height in pixels. */
export interface Place {
  x: number
  y: number
  high: number
}
const move = (x: number, y: number, scale: number) =>
  `translate(${short(x)} ${short(y)}) scale(${short(scale * 1000) / 1000})`

export function mark({ x, y, high }: Place, ink: string, dot = CORAL) {
  const scale = high / 40
  return `<g transform="${move(x - 32 * scale, y - 35 * scale, scale)}"><path d="${M}" fill="none" stroke="${ink}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="32" cy="50" r="5" fill="${dot}"/></g>`
}
/** The mark and the name. `x` is the left edge. */
export function signature({ x, y, high }: Place, { ink, dot }: Pick<Inks, 'ink' | 'dot'>) {
  const scale = high / 40
  return `${mark({ x: x + 22 * scale, y, high }, ink, dot)}<path transform="${move(x + 58 * scale, y - 32 * scale, scale)}" fill="${ink}" d="${NAME.d}"/>`
}
export const signatureWide = (high: number) => ((58 + NAME.w) * high) / 40

const drawMark = ({ deep, mark: sign, dot }: Inks, { x, y, high }: Place) =>
  `<circle cx="${short(x)}" cy="${short(y)}" r="${short(high * 0.5)}" fill="${deep}"/>${mark({ x, y, high: high * 0.5 }, sign, dot)}`

/** The same stroke, repeated like a wave: one of them carries the dot. */
function drawLines({ deep, fresh, ink, dot }: Inks, { x, y, high }: Place) {
  const scale = (high * 0.72) / 36
  const strokes = [deep, deep, fresh, ink, deep, deep].map(
    (color, i) =>
      `<path transform="${move(x - 32 * scale, y - 32.5 * scale + (i - 2.5) * high * 0.115, scale)}" d="${M}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
  )
  return `${strokes.join('')}<circle cx="${short(x)}" cy="${short(y + high * 0.42)}" r="${short(high * 0.045)}" fill="${dot}"/>`
}

/** What is drawn on a tile, so that it is seen on its colour. */
function tileInk({ deep, ground, ink, mark: sign }: Inks, color: string) {
  if (color === ink) return ground
  if (color === CORAL || color === '#9cf0c4' || color === '#ffffff') return NAVY
  return color === deep ? sign : '#ffffff'
}
const TILES = ['mark', '', 'quarter', 'ring', 'mark', 'dot', '', 'quarter', 'mark'] as const
/** The drawing inside a tile. `left` and `top` are its corner. */
function tileArt(kind: (typeof TILES)[number], { left, top, side }: Record<'left' | 'top' | 'side', number>) {
  const x = left + side / 2
  const y = top + side / 2
  return (ink: string, dot: string) =>
    ({
      '': '',
      mark: mark({ x, y, high: side * 0.5 }, ink, dot),
      dot: `<circle cx="${short(x)}" cy="${short(y)}" r="${short(side * 0.2)}" fill="${ink}"/>`,
      quarter: `<path d="M${short(left + side * 0.2)} ${short(top + side * 0.8)}a${short(side * 0.6)} ${short(side * 0.6)} 0 0 1 ${short(side * 0.6)} ${short(-side * 0.6)}v${short(side * 0.6)}z" fill="${ink}"/>`,
      ring: `<circle cx="${short(x)}" cy="${short(y)}" r="${short(side * 0.24)}" fill="none" stroke="${ink}" stroke-width="${short(side * 0.11)}"/>`,
    })[kind]
}
function drawTiles(inks: Inks, { x, y, high }: Place) {
  const { deep, fresh, ink } = inks
  const step = high / 3
  const gap = step * 0.08
  const side = step - gap
  return [deep, CORAL, fresh, ink, deep, deep, fresh, deep, CORAL]
    .map((color, i) => {
      const left = x - high / 2 + (i % 3) * step + gap / 2
      const top = y - high / 2 + Math.floor(i / 3) * step + gap / 2
      const inside = tileArt(TILES[i]!, { left, top, side })
      return `<rect x="${short(left)}" y="${short(top)}" width="${short(side)}" height="${short(side)}" rx="${short(side * 0.25)}" fill="${color}"/>${inside(tileInk(inks, color), color === CORAL ? '#ffffff' : CORAL)}`
    })
    .join('')
}

const DRAWINGS: Record<Art, (inks: Inks, place: Place) => string> = {
  mark: drawMark,
  lines: drawLines,
  tiles: drawTiles,
  plain: () => '',
}
export const drawArt = (art: Art, inks: Inks, place: Place) => DRAWINGS[art](inks, place)
