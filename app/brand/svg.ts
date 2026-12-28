// From a drawing to a file that stands alone, or to a canvas.
import mona from '@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2?url'
import { base64, FLAT_FONT, flatFont, gapOf, short } from './flat/letters'
import type { Size, Word } from './model'
import type { Drawing } from './vector'

const safe = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`)
const open = ({ w, h }: Drawing) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
const fontFace = (name: string, weights: string, letters: string) =>
  `<style>@font-face{font-family:"${name}";font-weight:${weights};src:url(data:font/woff2;base64,${letters})}</style>`
const textTag = (word: Omit<Word, 'middle'>, font: string, more = '') =>
  `<text x="${short(word.x)}" y="${short(word.y)}" font-family="${font}, sans-serif" font-weight="${word.weight}" font-size="${short(word.size)}" letter-spacing="${short(word.spacing)}"${more} fill="${safe(word.fill)}">${safe(word.text)}</text>`

/** The font travels inside when there are words. */
export async function svgOf(drawing: Drawing) {
  const style = drawing.words.length ? fontFace(FLAT_FONT, '200 800', await flatFont()) : ''
  const words = drawing.words.map((word) => textTag({ ...word, spacing: gapOf(word.weight) * word.size }, FLAT_FONT))
  return `${open(drawing)}${style}${drawing.shapes}${words.join('')}</svg>`
}
/** A scene in 3D is a picture, whatever the file. The words above it stay letters: sharp at any size, and easy to change. */
export async function svgOver(picture: HTMLCanvasElement, words: Word[], size: Size) {
  const letters = base64(await (await fetch(mona)).arrayBuffer())
  const { width, height } = picture
  const texts = words.map((word) => textTag(word, 'Mona Sans', word.middle ? ' text-anchor="middle"' : ''))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="0 0 ${width} ${height}">${fontFace('Mona Sans', '200 900', letters)}<image width="${width}" height="${height}" href="${picture.toDataURL('image/jpeg', 0.93)}"/>${texts.join('')}</svg>`
}
/** The words are written by the canvas: a browser may draw an SVG picture before its font is ready. */
export async function paintFlat(target: HTMLCanvasElement, drawing: Drawing, scale = 1) {
  const image = new Image()
  image.src = `data:image/svg+xml,${encodeURIComponent(`${open(drawing)}${drawing.shapes}</svg>`)}`
  await image.decode()
  target.width = Math.round(drawing.w * scale)
  target.height = Math.round(drawing.h * scale)
  const pen = target.getContext('2d')!
  pen.drawImage(image, 0, 0, target.width, target.height)
  pen.scale(scale, scale)
  for (const word of drawing.words) {
    pen.font = `${word.weight} ${word.size}px "${FLAT_FONT}", system-ui, sans-serif`
    pen.letterSpacing = `${gapOf(word.weight) * word.size}px`
    pen.fillStyle = word.fill
    pen.fillText(word.text, word.x, word.y)
  }
}
