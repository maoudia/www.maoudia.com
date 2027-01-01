// A sign of the brand on a background: the same places for the preview, the picture and the SVG.
/** Where a drawing goes in a file `width` wide. A background leaves some air around it; a portrait stands on the bottom edge. */
export function markPlan(one: { w: number; h: number; sits?: boolean }, width: number, ground: boolean): MarkPlan {
  const air = ground ? Math.min(one.w, one.h) * 0.16 : 0
  const k = width / (one.w + air * 2)
  const high = one.h + air * (one.sits ? 1 : 2)
  return { w: width, h: Math.max(1, Math.round(high * k)), x: air * k, y: air * k, dw: one.w * k, dh: one.h * k }
}
/** Where a drawing goes in its file, in pixels. `round`: the corners of an icon. */
export interface MarkPlan {
  w: number
  h: number
  x: number
  y: number
  dw: number
  dh: number
  round?: number
}
/** What an icon shows in front of its background: its left, its top, its width and its height, as shares of the square. */
export interface Tile {
  file: string
  /** The one for a dark background. */
  onDark?: string
  /** The width of the picture in pixels, when it is not a vector. */
  real?: number
  at: readonly [number, number, number, number]
  round: number
}
/** The background fills the icon, in its shape. */
export function tilePlan({ at: [x, y, w, h], round }: Tile, width: number): MarkPlan {
  return { w: width, h: width, x: x * width, y: y * width, dw: w * width, dh: h * width, round: round * width }
}
export const MARK_WIDTHS = [128, 256, 512, 1024, 2048, 4096]
export const markWidth = (value: number) => Math.round(Math.max(16, Math.min(4096, Number(value) || 16)))
/** Wider than the pixels of the picture: a photo is softer there. A vector never is. */
export const markSoft = (
  one: { w: number; h: number; sits?: boolean; type: string; real?: number },
  width: number,
  ground: boolean,
) => one.type !== 'SVG' && markPlan(one, width, ground).dw > (one.real ?? one.w)
function groundSvg(ground: string) {
  if (ground === 'none') return ''
  if (ground.startsWith('<')) return ground
  return `<rect width="100%" height="100%" fill="${ground}"/>`
}
/** `ground` is a hex colour, `none`, or shapes already drawn for this size. The source keeps its own shapes. */
export function markSvg(source: string, { w, h, x, y, dw, dh, round }: MarkPlan, ground: string) {
  const n = (value: number) => +value.toFixed(2)
  const sign = source.replace(/^[^]*?<svg/, `<svg x="${n(x)}" y="${n(y)}" width="${n(dw)}" height="${n(dh)}"`)
  const all = groundSvg(ground) + sign
  const cut = round
    ? `<clipPath id="tile"><rect width="${w}" height="${h}" rx="${n(round)}"/></clipPath><g clip-path="url(#tile)">${all}</g>`
    : all
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${cut}</svg>`
}
