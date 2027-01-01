// From a drawing to a file that stands alone, or to a canvas.
import mona from '@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2?url'
import { isThemed } from './dress'
import { base64, FLAT_FONT, flatFont, gapOf, short } from './flat/letters'
import { isExtra, type Frame, type Layer, type Part, type Sides } from './layers'
import type { Size, Word } from './model'
import { loadSigns, svgPicture } from './pictures'
import { hasText, layerTags, paintLayers, pose, poseTag, safe, type Own, type Sheet, type Zoom } from './sheet'
import type { Drawing } from './vector'

/** The words of a scene in 3D, apart from its picture, and how the person placed them. */
export interface Aside {
  words: Word[]
  part?: Part
  layer?: Layer
}
const open = ({ w, h }: Sides, view: Sides = { w, h }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${view.w} ${view.h}">`
const fontFace = (name: string, weights: string, letters: string) =>
  `<style>@font-face{font-family:"${name}";font-weight:${weights};src:url(data:font/woff2;base64,${letters})}</style>`
const textTag = (word: Omit<Word, 'middle'>, font: string, more = '') =>
  `<text x="${short(word.x)}" y="${short(word.y)}" font-family="${font}, sans-serif" font-weight="${word.weight}" font-size="${short(word.size)}" letter-spacing="${short(word.spacing)}"${more} fill="${safe(word.fill)}">${safe(word.text)}</text>`
const monaFace = async () => fontFace('Mona Sans', '200 900', base64(await (await fetch(mona)).arrayBuffer()))
const flatFace = async () => fontFace(FLAT_FONT, '200 800', await flatFont())
const faceOf = (sheet: Sheet) => (sheet.who === 'maidaf' ? flatFace() : monaFace())
/** The font of the texts that a person added, when there are some. */
export const textFace = async (sheet: Sheet) => (hasText(sheet) ? faceOf(sheet) : '')

/** Only a drawing that goes past its own shape needs to be cut. */
function cutTag({ w, h, round }: Drawing, { dress, layers }: Sheet, inside: string) {
  if (round === undefined || !(isThemed(dress) || layers.some(isExtra))) return inside
  return `<clipPath id="cut"><rect width="${w}" height="${h}" rx="${short(round)}"/></clipPath><g clip-path="url(#cut)">${inside}</g>`
}
/** The font travels inside when there are words. */
export async function svgOf(drawing: Drawing, sheet: Sheet, zoom?: Zoom) {
  await loadSigns(sheet.layers)
  const { art, words, ground } = drawing
  const shown = words && sheet.layers.some(({ kind }) => kind === 'words')
  const style = shown || hasText(sheet) ? await faceOf(sheet) : ''
  const own = (layer: Layer) => {
    if (layer.kind === 'art') return art ? poseTag(layer, art, drawing, art.shapes) : ''
    if (!words) return ''
    const texts = words.list.map((word) => textTag({ ...word, spacing: gapOf(word.weight) * word.size }, FLAT_FONT))
    return poseTag(layer, words, drawing, words.shapes + texts.join(''))
  }
  return `${open(drawing)}${style}${cutTag(drawing, sheet, ground + layerTags({ full: drawing, sheet, zoom }, own))}</svg>`
}
/** A scene in 3D is a picture, whatever the file. What is above it stays letters and shapes: sharp at any size, and easy to change. */
export async function svgOver(picture: HTMLCanvasElement, { words, part, layer }: Aside, sheet: Sheet, size: Size) {
  const view = { w: picture.width, h: picture.height }
  const style = words.length || hasText(sheet) ? await monaFace() : ''
  const texts = words.map((word) => textTag(word, 'Mona Sans', word.middle ? ' text-anchor="middle"' : '')).join('')
  const placed = part && layer ? poseTag(layer, part, view, texts) : texts
  return `${open(size, view)}${style}<image width="${view.w}" height="${view.h}" href="${picture.toDataURL('image/jpeg', 0.93)}"/>${placed}${layerTags({ full: view, sheet }, () => '')}</svg>`
}

/** The words are written by the canvas: a browser may draw an SVG picture before its font is ready. */
function writeFlat(pen: CanvasRenderingContext2D, { list }: NonNullable<Drawing['words']>) {
  for (const word of list) {
    pen.font = `${word.weight} ${word.size}px "${FLAT_FONT}", system-ui, sans-serif`
    pen.letterSpacing = `${gapOf(word.weight) * word.size}px`
    pen.fillStyle = word.fill
    pen.fillText(word.text, word.x, word.y)
  }
}
interface FlatOrder {
  sheet: Sheet
  scale?: number
  zoom?: Zoom
}
export async function paintFlat(
  target: HTMLCanvasElement,
  drawing: Drawing,
  { sheet, scale = 1, zoom }: FlatOrder,
): Promise<Frame[]> {
  const size = { w: Math.round(drawing.w * scale), h: Math.round(drawing.h * scale) }
  const draw = (shapes = '') => shapes && svgPicture(`${open(size, drawing)}${shapes}</svg>`)
  const find = (kind: Layer['kind']) => sheet.layers.find((layer) => layer.kind === kind)
  const shapesOf = (kind: 'art' | 'words') => {
    const [part, layer] = [drawing[kind], find(kind)]
    return part && layer && poseTag({ ...layer, opacity: 1 }, part, drawing, part.shapes)
  }
  const [ground, art, signature] = await Promise.all([
    draw(drawing.ground),
    draw(shapesOf('art')),
    draw(shapesOf('words')),
    loadSigns(sheet.layers),
  ])
  target.width = size.w
  target.height = size.h
  const pen = target.getContext('2d')!
  pen.scale(scale, scale)
  const { w, h, round, words } = drawing
  if (round !== undefined) {
    pen.beginPath()
    pen.roundRect(0, 0, w, h, round)
    pen.clip()
  }
  const put = (image: '' | HTMLImageElement) => image && pen.drawImage(image, 0, 0, w, h)
  put(ground)
  const owns: Partial<Record<'art' | 'words', Own>> = {
    ...(drawing.art && { art: { ...drawing.art, paint: () => void put(art) } }),
    ...(words && {
      words: {
        ...words,
        paint(layer) {
          put(signature)
          pose(pen, layer, words, drawing)
          writeFlat(pen, words)
        },
      },
    }),
  }
  return paintLayers({ pen, full: drawing, sheet, zoom }, owns)
}
