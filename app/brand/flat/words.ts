import { choicesOf, largest, type Box } from '../canvas/lines'
import { signature, signatureWide, type Inks } from './art'
import { FLAT_FONT, gapOf, short } from './letters'

export interface FlatWord {
  text: string
  x: number
  y: number
  size: number
  weight: number
  fill: string
}
interface Text {
  title: string
  line: string
  call: string
}
type Measure = (text: string, weight: number, size: number) => number

function createMeasure(): Measure {
  const pen = document.createElement('canvas').getContext('2d')!
  return (text, weight, size) => {
    pen.font = `${weight} ${size}px "${FLAT_FONT}", system-ui, sans-serif`
    return pen.measureText(text).width + text.length * gapOf(weight) * size
  }
}

/** The heights of the signature, the line and the button, for a size of the title. */
const partsOf = (piece: Text, box: Box, size: number) => ({
  top: Math.max(size * 0.5, box.h * 0.1),
  line: piece.line ? Math.max(size * 0.32, box.h * 0.055) : 0,
  call: piece.call ? Math.max(size * 0.3, box.h * 0.052) : 0,
})
const highOf = (rows: string[], size: number, { top, line, call }: ReturnType<typeof partsOf>) =>
  top * 1.75 + rows.length * size * 1.05 + line * 1.9 + call * 3.4

function fitFlat(piece: Text, box: Box, wide: Measure) {
  const fits = (rows: string[], size: number) => {
    const parts = partsOf(piece, box, size)
    const { top, line, call } = parts
    const widest = Math.max(
      signatureWide(top),
      ...rows.map((row) => wide(row, 800, size)),
      line && wide(piece.line, 500, line),
      call && wide(piece.call, 750, call) + call * 2.8,
    )
    return widest <= box.w && highOf(rows, size, parts) <= box.h
  }
  const choices = choicesOf(piece.title, (text) => wide(text, 800, 100))
  return largest(choices, box.h * 0.5, 5, fits)
}

/** The words that fit in the box, as large as they can be, under the signature. */
export function setWords(piece: Text, box: Box, tint: Inks) {
  const wide = createMeasure()
  const { rows, size } = fitFlat(piece, box, wide)
  const parts = partsOf(piece, box, size)
  const { top, line, call } = parts
  const words: FlatWord[] = []
  let y = box.y + (box.h - highOf(rows, size, parts)) / 2
  let shapes = signature({ x: box.x, y: y + top / 2, high: top }, tint)
  y += top * 1.75
  for (const text of rows) {
    words.push({ text, x: box.x, y: y + size * 0.8, size, weight: 800, fill: tint.ink })
    y += size * 1.05
  }
  if (line) {
    words.push({ text: piece.line, x: box.x, y: y + line * 1.3, size: line, weight: 500, fill: tint.soft })
    y += line * 1.9
  }
  if (call) {
    const w = wide(piece.call, 750, call) + call * 2.8
    const h = call * 2.6
    y += call * 0.8
    shapes += `<rect x="${short(box.x)}" y="${short(y)}" width="${short(w)}" height="${short(h)}" rx="${short(h / 2)}" fill="${tint.key}"/>`
    words.push({ text: piece.call, x: box.x + call * 1.4, y: y + h * 0.63, size: call, weight: 750, fill: tint.keyInk })
  }
  const widest = Math.max(
    signatureWide(top),
    ...rows.map((row) => wide(row, 800, size)),
    line && wide(piece.line, 500, line),
  )
  return { shapes, words, sides: { w: Math.min(box.w, widest), h: highOf(rows, size, parts) } }
}
