// Pictures drawn in a canvas, for the books and the sky of the library.
import { CanvasTexture, Color, SRGBColorSpace } from 'three'

export type Pen = CanvasRenderingContext2D

export function face(width: number, height: number, paint: (pen: Pen) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
/** Cuts a text in lines that fit. */
export function lines(pen: Pen, text: string, width: number) {
  const out: string[] = []
  for (const word of text.split(' ')) {
    const longer = out.length ? `${out.at(-1)} ${word}` : word
    if (out.length && pen.measureText(longer).width <= width) out[out.length - 1] = longer
    else out.push(word)
  }
  return out
}
export const mix = (color: string, other: string, share: number) =>
  `#${new Color(color).lerp(new Color(other), share).getHexString()}`

export type Stops = [at: number, color: string][]
export function fillWith(pen: Pen, gradient: CanvasGradient, stops: Stops, [width, height]: [number, number]) {
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  pen.fillStyle = gradient
  pen.fillRect(0, 0, width, height)
}
