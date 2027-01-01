// A sign of the brand on a background: the same places for the preview, the picture and the SVG.
/** Where a drawing goes in a file `width` wide. A background leaves some air around it; a portrait stands on the bottom edge. */
export function markPlan(one: { w: number; h: number; sits?: boolean }, width: number, ground: boolean) {
  const air = ground ? Math.min(one.w, one.h) * 0.16 : 0
  const k = width / (one.w + air * 2)
  const high = one.h + air * (one.sits ? 1 : 2)
  return { w: width, h: Math.max(1, Math.round(high * k)), x: air * k, y: air * k, dw: one.w * k, dh: one.h * k }
}
export const MARK_WIDTHS = [128, 256, 512, 1024, 2048, 4096]
export const markWidth = (value: number) => Math.round(Math.max(16, Math.min(4096, Number(value) || 16)))
/** Wider than the pixels of the picture: a photo is softer there. A vector never is. */
export const markSoft = (
  one: { w: number; h: number; sits?: boolean; type: string; real?: number },
  width: number,
  ground: boolean,
) => one.type !== 'SVG' && markPlan(one, width, ground).dw > (one.real ?? one.w)
const DUO =
  '<defs><linearGradient id="ground" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd9bd"/><stop offset="1" stop-color="#c9deff"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#ground)"/>'
function groundSvg(ground: string) {
  if (ground === 'none') return ''
  if (ground.startsWith('<')) return ground
  return ground === 'duo' ? DUO : `<rect width="100%" height="100%" fill="${ground}"/>`
}
/** `ground` is a hex colour, `duo` for the two colours of the site, `none`, or shapes already drawn for this size. The source keeps its own shapes. */
export function markSvg(source: string, one: { w: number; h: number; sits?: boolean }, width: number, ground: string) {
  const { w, h, x, y, dw, dh } = markPlan(one, width, ground !== 'none')
  const n = (value: number) => +value.toFixed(2)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${groundSvg(ground)}${source.replace(/^[^]*?<svg/, `<svg x="${n(x)}" y="${n(y)}" width="${n(dw)}" height="${n(dh)}"`)}</svg>`
}
