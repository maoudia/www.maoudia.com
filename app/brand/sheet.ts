// Draws the layers of a person, from the back to the front: on a canvas, or as the shapes of an SVG.
import type { Owner } from './bundle'
import { isThemed, themeOf, type Dress } from './dress'
import { NAVY } from './flat/art'
import { FLAT_FONT, gapOf, short } from './flat/letters'
import {
  extraFrame,
  frameOf,
  isCover,
  isExtra,
  LEADING,
  middleOf,
  sidesOf,
  type Extra,
  type Frame,
  type Layer,
  type Part,
  type Sides,
} from './layers'
import { photoOf, signOf, urlOf } from './pictures'

type Pen = CanvasRenderingContext2D
type Of<Kind extends Layer['kind']> = Extract<Layer, { kind: Kind }>
/** What a person arranged on one drawing. */
export interface Sheet {
  who: Owner
  /** Only the ones to draw. */
  layers: readonly Layer[]
  dress?: Dress
}
/** An icon that needs room around its subject. `foot`: the subject stands on the bottom edge. */
export interface Zoom {
  by: number
  foot?: boolean
}
export interface Board {
  pen: Pen
  full: Sides
  sheet: Sheet
  zoom?: Zoom
}
/** What the studio draws itself. It places itself with `pose`, or knows a better way. */
export interface Own extends Part {
  paint: (layer: Layer) => void
}
export type Owns = Partial<Record<'art' | 'words', Own>>

const LETTERS = {
  moncef: { font: 'Mona Sans Variable', name: 'Mona Sans', weight: 740, gap: -0.032 },
  maidaf: { font: FLAT_FONT, name: FLAT_FONT, weight: 800, gap: gapOf(800) },
}
let ruler: Pen | undefined
function measure(who: Owner) {
  ruler ??= document.createElement('canvas').getContext('2d')!
  const pen = ruler
  const { font, weight, gap } = LETTERS[who]
  pen.font = `${weight} 100px "${font}", system-ui, sans-serif`
  return (text: string) => pen.measureText(text).width / 100 + text.length * gap
}
const sidesIn = (layer: Extra, full: Sides, who: Owner) => sidesOf(layer, full, measure(who))
/** The dark and the light of a photo in two colours. */
function duoOf({ who, dress }: Sheet): readonly [string, string] {
  if (!isThemed(dress)) return who === 'maidaf' ? [NAVY, '#9cf0c4'] : ['#10266b', '#ffd9bd']
  const { dark, colors, ink, id } = themeOf(dress)
  // On cobalt, the dark of a photo needs to be darker than the ground.
  if (dark) return [id === 'cobalt' ? NAVY : colors[0], '#ffffff']
  return [ink, colors[0]]
}

/** Every shape is a rectangle with round corners. A ring is only its line. */
function figureOf({ figure }: Of<'shape'>, { w, h }: Sides) {
  const line = figure === 'ring' ? h * 0.16 : 0
  const box = { w: w - line, h: h - line }
  return { ...box, line, radius: figure === 'tile' ? h * 0.22 : box.h / 2 }
}
const cornerOf = ({ round, cover }: Of<'photo'>, { w, h }: Sides) => (cover ? 0 : (round * Math.min(w, h)) / 2)
/** The part of a photo that a square keeps. */
function cutOf({ width, height }: { width: number; height: number }, square?: boolean) {
  if (!square) return [0, 0, width, height] as const
  const side = Math.min(width, height)
  return [(width - side) / 2, (height - side) / 2, side, side] as const
}
/** The foot of each row, from the middle of the text. */
const footOf = (i: number, h: number, unit: number) => -h / 2 + unit * (LEADING * (i + 0.5) + 0.35)

const PAINT: { [Kind in Extra['kind']]: (layer: Of<Kind>, sides: Sides, board: Board) => void } = {
  photo(layer, { w, h }, { pen, sheet }) {
    const { board } = photoOf(layer.src, layer.effect, duoOf(sheet))
    pen.beginPath()
    pen.roundRect(-w / 2, -h / 2, w, h, cornerOf(layer, { w, h }))
    pen.clip()
    pen.drawImage(board, ...cutOf(board, layer.crop && !layer.cover), -w / 2, -h / 2, w, h)
  },
  sign: ({ src }, { w, h }, { pen }) => pen.drawImage(signOf(src).board, -w / 2, -h / 2, w, h),
  shape(layer, sides, { pen }) {
    const { w, h, line, radius } = figureOf(layer, sides)
    pen.beginPath()
    pen.roundRect(-w / 2, -h / 2, w, h, radius)
    if (line) Object.assign(pen, { strokeStyle: layer.color, lineWidth: line }).stroke()
    else Object.assign(pen, { fillStyle: layer.color }).fill()
  },
  text({ text, color, size }, { h }, { pen, full, sheet }) {
    const { font, weight, gap } = LETTERS[sheet.who]
    const unit = Math.min(full.w, full.h) * size
    pen.font = `${weight} ${unit}px "${font}", system-ui, sans-serif`
    pen.letterSpacing = `${gap * unit}px`
    pen.textAlign = 'center'
    pen.textBaseline = 'alphabetic'
    pen.fillStyle = color
    for (const [i, row] of text.split('\n').entries()) pen.fillText(row, 0, footOf(i, h, unit))
  },
}
function paintExtra(board: Board, layer: Extra): Frame {
  const { pen, full, sheet } = board
  const sides = sidesIn(layer, full, sheet.who)
  const { x, y } = middleOf(layer, sides, full)
  pen.translate(x * full.w, y * full.h)
  pen.rotate((layer.turn * Math.PI) / 180)
  if (layer.flip) pen.scale(-1, 1)
  pen.imageSmoothingQuality = 'high'
  ;(PAINT[layer.kind] as (layer: Extra, sides: Sides, board: Board) => void)(layer, sides, board)
  return extraFrame(layer, sides, full)
}
/** Puts the pen where the person moved a part of the studio. */
export function pose(pen: Pen, layer: Layer, { x, y }: Part, full: Sides) {
  pen.translate(x + layer.x * full.w, y + layer.y * full.h)
  pen.rotate((layer.turn * Math.PI) / 180)
  pen.scale(layer.size, layer.size)
  pen.translate(-x, -y)
}
function zoomPen(pen: Pen, { w, h }: Sides, { by, foot }: Zoom) {
  pen.translate((w * (1 - by)) / 2, (h * (1 - by)) / (foot ? 1 : 2))
  pen.scale(by, by)
}
/** Draws every layer, and says where each one is. */
export function paintLayers(board: Board, owns: Owns): Frame[] {
  const { pen, full, sheet, zoom } = board
  return sheet.layers.flatMap((layer) => {
    const own = isExtra(layer) ? undefined : owns[layer.kind]
    if (!isExtra(layer) && !own) return []
    pen.save()
    pen.globalAlpha = layer.opacity
    if (zoom && !isCover(layer)) zoomPen(pen, full, zoom)
    if (own) own.paint(layer)
    const frame = isExtra(layer) ? paintExtra(board, layer) : frameOf(layer, own!, full)
    pen.restore()
    return [frame]
  })
}

export const safe = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`)
const rect = ({ w, h }: Sides, more: string) =>
  `<rect x="${short(-w / 2)}" y="${short(-h / 2)}" width="${short(w)}" height="${short(h)}" ${more}/>`
const imageTag = ({ w, h }: Sides, url: string, more = '') =>
  `<image x="${short(-w / 2)}" y="${short(-h / 2)}" width="${short(w)}" height="${short(h)}" ${more}href="${url}"/>`
/** A sign stays a vector when it is one. Its middle is at 0. */
export function signTag(src: string, { w, h }: Sides) {
  const picture = signOf(src)
  if (!picture.source) return imageTag({ w, h }, urlOf(picture))
  const at = `x="${short(-w / 2)}" y="${short(-h / 2)}" width="${short(w)}" height="${short(h)}"`
  return picture.source.replace(/^[^]*?<svg/, `<svg ${at}`)
}
const TAG: { [Kind in Extra['kind']]: (layer: Of<Kind>, sides: Sides, board: Omit<Board, 'pen'>) => string } = {
  photo(layer, sides, { sheet }) {
    const id = `cut-${safe(layer.id)}`
    const more = `preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})" `
    const url = urlOf(photoOf(layer.src, layer.effect, duoOf(sheet)))
    return `<clipPath id="${id}">${rect(sides, `rx="${short(cornerOf(layer, sides))}"`)}</clipPath>${imageTag(sides, url, more)}`
  },
  sign: ({ src }, sides) => signTag(src, sides),
  shape(layer, sides) {
    const { w, h, line, radius } = figureOf(layer, sides)
    const color = safe(layer.color)
    const ink = line ? `fill="none" stroke="${color}" stroke-width="${short(line)}"` : `fill="${color}"`
    return rect({ w, h }, `rx="${short(radius)}" ${ink}`)
  },
  text({ text, color, size }, { h }, { full, sheet }) {
    const { name, weight, gap } = LETTERS[sheet.who]
    const unit = Math.min(full.w, full.h) * size
    const rows = text.split('\n').map((row, i) => `<tspan x="0" y="${short(footOf(i, h, unit))}">${safe(row)}</tspan>`)
    return `<text text-anchor="middle" font-family="${name}, sans-serif" font-weight="${weight}" font-size="${short(unit)}" letter-spacing="${short(gap * unit)}" fill="${safe(color)}">${rows.join('')}</text>`
  },
}
const four = (value: number) => +value.toFixed(4)
/** The same moves as `pose`, for an SVG. */
export function poseTag(layer: Layer, { x, y }: Part, full: Sides, inside: string) {
  const { turn, size, opacity } = layer
  if (!layer.x && !layer.y && !turn && size === 1 && opacity === 1) return inside
  const at = `translate(${short(x + layer.x * full.w)} ${short(y + layer.y * full.h)}) rotate(${turn}) scale(${four(size)}) translate(${short(-x)} ${short(-y)})`
  return `<g transform="${at}"${opacity < 1 ? ` opacity="${opacity}"` : ''}>${inside}</g>`
}
function extraTag(layer: Extra, board: Omit<Board, 'pen'>) {
  const { full, sheet } = board
  const sides = sidesIn(layer, full, sheet.who)
  const { x, y } = middleOf(layer, sides, full)
  const inside = (TAG[layer.kind] as (layer: Extra, sides: Sides, board: Omit<Board, 'pen'>) => string)(
    layer,
    sides,
    board,
  )
  const at = `translate(${short(x * full.w)} ${short(y * full.h)}) rotate(${layer.turn})${layer.flip ? ' scale(-1 1)' : ''}`
  return `<g transform="${at}"${layer.opacity < 1 ? ` opacity="${layer.opacity}"` : ''}>${inside}</g>`
}
/** The layers as the shapes of an SVG. `own` gives the ones of the studio. */
export function layerTags(board: Omit<Board, 'pen'>, own: (layer: Layer) => string) {
  const { full, sheet, zoom } = board
  const tags = sheet.layers.map((layer) => {
    const tag = isExtra(layer) ? extraTag(layer, board) : own(layer)
    if (!zoom || zoom.by === 1 || isCover(layer) || !tag) return tag
    const [left, top] = [full.w * (1 - zoom.by), full.h * (1 - zoom.by)]
    return `<g transform="translate(${short(left / 2)} ${short(top / (zoom.foot ? 1 : 2))}) scale(${zoom.by})">${tag}</g>`
  })
  return tags.join('')
}
export const hasText = ({ layers }: Sheet) => layers.some(({ kind }) => kind === 'text')
