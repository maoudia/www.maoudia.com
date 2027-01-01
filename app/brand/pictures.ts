// The pictures of the editor: the photos of a person, the signs of the brand, the backgrounds of the themes.
// A photo is read, made smaller and kept in this page. It never leaves the browser.
import { isThemed, themeOf, type Dress } from './dress'
import { groundShapes, svgBox, svgUrl } from './ground'
import type { Effect, Layer, Sides } from './layers'

interface Picture {
  board: HTMLCanvasElement | HTMLImageElement
  /** Some of it is transparent: a JPG would lose it. */
  clear: boolean
  url?: string
  /** The shapes of a sign, when it is a vector. */
  source?: string
}
/** Enough for the largest size of the studio, without filling the memory of a phone. */
const LARGEST = 2600
const kept = new Map<string, Picture>()
let count = 0

function boardOf(w: number, h: number) {
  const board = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) })
  return { board, pen: board.getContext('2d', { willReadFrequently: true })! }
}
function isClear(pen: CanvasRenderingContext2D, { width, height }: HTMLCanvasElement) {
  const { data } = pen.getImageData(0, 0, width, height)
  for (let i = 3; i < data.length; i += 4) if (data[i]! < 250) return true
  return false
}
/** Draws the photo again: its hidden data (the place, the camera) stays behind. */
export async function readPhoto(file: Blob) {
  if (!file.type.startsWith('image/') || file.type.includes('svg')) throw new TypeError(file.type)
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, LARGEST / Math.max(bitmap.width, bitmap.height))
  const { board, pen } = boardOf(Math.max(1, bitmap.width * scale), Math.max(1, bitmap.height * scale))
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(bitmap, 0, 0, board.width, board.height)
  bitmap.close()
  const src = `photo-${++count}`
  kept.set(src, { board, clear: file.type !== 'image/jpeg' && isClear(pen, board) })
  return { src, ratio: board.width / board.height }
}
export const forgetPictures = () => kept.clear()

const channels = (color: string) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16))
/** From the dark of the photo to its light: two colours, or black and white. */
function recolor(from: HTMLCanvasElement, [dark, light]: readonly [string, string]) {
  const { board, pen } = boardOf(from.width, from.height)
  pen.drawImage(from, 0, 0)
  const picture = pen.getImageData(0, 0, board.width, board.height)
  const { data } = picture
  const [low, high] = [channels(dark), channels(light)]
  const table = Array.from({ length: 256 }, (_, level) =>
    low.map((value, i) => value + ((high[i]! - value) * level) / 255),
  )
  for (let i = 0; i < data.length; i += 4) {
    const level = Math.round(data[i]! * 0.299 + data[i + 1]! * 0.587 + data[i + 2]! * 0.114)
    data.set(table[level]!, i)
  }
  pen.putImageData(picture, 0, 0)
  return board
}
/** The photo in the colours that were chosen. Each version is made once. */
export function photoOf(src: string, effect: Effect, duo: readonly [string, string]) {
  const whole = kept.get(src)!
  if (effect === 'none') return whole
  const colors = effect === 'mono' ? (['#000000', '#ffffff'] as const) : duo
  const name = `${src} ${colors.join()}`
  if (!kept.has(name))
    kept.set(name, { ...whole, url: undefined, board: recolor(whole.board as HTMLCanvasElement, colors) })
  return kept.get(name)!
}
export const signOf = (src: string) => kept.get(src)!
/** The picture as text, for an SVG that stands alone. */
export function urlOf(picture: Picture) {
  const { board, clear } = picture
  return (picture.url ??=
    board instanceof HTMLCanvasElement ? board.toDataURL(clear ? 'image/png' : 'image/jpeg', 0.92) : board.src)
}

async function imageOf(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
export const svgPicture = (source: string) => imageOf(svgUrl(source))
function textOf(blob: Blob) {
  return new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done(String(reader.result))
    reader.onerror = () => fail(reader.error)
    reader.readAsDataURL(blob)
  })
}
/** A browser that draws a small SVG large makes it soft, and another refuses it without a size: it gets a large one. */
function largeSvg(source: string) {
  const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  const [, , w, h] = root.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number]
  const scale = 2400 / Math.max(w, h)
  root.setAttribute('width', String(w * scale))
  root.setAttribute('height', String(h * scale))
  return new XMLSerializer().serializeToString(root)
}
export async function loadSign(src: string) {
  if (kept.has(src)) return
  const answer = await fetch(src)
  if (!answer.ok) throw new Error(src)
  if (src.endsWith('.svg')) {
    const source = await answer.text()
    kept.set(src, { board: await svgPicture(largeSvg(source)), clear: true, source })
  } else kept.set(src, { board: await imageOf(await textOf(await answer.blob())), clear: true })
}
/** The signs must be there before the drawing starts. */
export const loadSigns = (layers: readonly Layer[]) =>
  Promise.all(layers.map((layer) => layer.kind === 'sign' && loadSign(layer.src)))

const grounds = new Map<string, HTMLImageElement>()
/** The background of a theme, in the pixels of the picture. */
export async function themeGround(dress: Dress | undefined, size: Sides) {
  if (!isThemed(dress)) return
  const name = `${dress.theme} ${dress.pattern} ${size.w} ${size.h}`
  const ready = grounds.get(name) ?? (await svgPicture(svgBox(size, groundShapes(themeOf(dress), dress.pattern, size))))
  if (grounds.size > 20) grounds.clear()
  grounds.set(name, ready)
  return ready
}
