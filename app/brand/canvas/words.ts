import type { Part } from '../layers'
import type { Banner, Word } from '../model'
import { drawArrow, drawPill } from './button'
import { choicesOf, largest, type Box } from './lines'
import { INK, type Tones } from './tones'

type Pen = CanvasRenderingContext2D
type Write = (text: string, x: number, y: number) => void

function setFont(pen: Pen, weight: number, size: number) {
  pen.font = `${weight} ${size}px "Mona Sans Variable", system-ui, sans-serif`
  pen.letterSpacing = `${(weight > 700 ? -0.032 : -0.008) * size}px`
}

/** A word for an SVG, with the font and the colour the pen has now. */
function wordOf(pen: Pen, text: string, x: number, y: number): Word {
  // An SVG sets its letters on their feet, the canvas on their middle: the difference between the two is read on the letters.
  const { textBaseline } = pen
  const centre = pen.measureText(text).actualBoundingBoxAscent
  pen.textBaseline = 'alphabetic'
  const feet = pen.measureText(text).actualBoundingBoxAscent
  pen.textBaseline = textBaseline
  const [, weight, size] = /^(\d+) ([\d.]+)px/.exec(pen.font)!
  return {
    text,
    x,
    y: y + feet - centre,
    size: Number(size),
    weight: Number(weight),
    fill: String(pen.fillStyle),
    spacing: Number.parseFloat(pen.letterSpacing),
    middle: pen.textAlign === 'center',
  }
}

/** The size of the line and of the button, for a size of the title. */
const partsOf = (piece: Banner, box: Box, size: number) => ({
  line: piece.line ? Math.max(size * 0.32, box.h * 0.055) : 0,
  call: piece.call ? Math.max(size * 0.3, box.h * 0.052) : 0,
})
const buttonWidth = (pen: Pen, text: string, letter: number) => pen.measureText(text).width + letter * 4.6

function fitWords(pen: Pen, piece: Banner, box: Box) {
  const wide = (text: string, weight: number, size: number) => {
    setFont(pen, weight, size)
    return pen.measureText(text).width
  }
  const widest = (rows: string[], size: number) => {
    const { line, call } = partsOf(piece, box, size)
    const title = Math.max(0, ...rows.map((row) => wide(row, 740, size)))
    const under = piece.line ? wide(piece.line, 520, line) : 0
    setFont(pen, 660, call || 1)
    const button = piece.call ? buttonWidth(pen, piece.call, call) : 0
    return Math.max(title, under, button)
  }
  const fits = (rows: string[], size: number) => {
    const { line, call } = partsOf(piece, box, size)
    return widest(rows, size) <= box.w && rows.length * size * 1.03 + line * 1.9 + call * 3.9 <= box.h
  }
  const choices = choicesOf(piece.title, (text) => wide(text, 740, 100))
  const { rows, size } = largest(choices, box.h * 0.5, 6, fits)
  return { rows, size, w: widest(rows, size) }
}

function drawButton(
  pen: Pen,
  piece: Banner,
  { tones, write }: { tones: Tones; write: Write },
  at: { x: number; y: number; letter: number; middle: boolean },
) {
  const { letter } = at
  const { material } = piece.look
  // The printed button has the colour of the words: its letters take the one of the night, or of the day.
  const paper = tones.night ? INK : '#ffffff'
  setFont(pen, 660, letter)
  const w = buttonWidth(pen, piece.call, letter)
  const plan = { left: at.middle ? at.x - w / 2 : at.x, top: at.y + letter * 0.75, w, h: letter * 2.75, letter }
  drawPill(pen, plan, tones, material)
  pen.textAlign = 'left'
  pen.fillStyle = material === 'matte' ? paper : tones.onKey
  write(piece.call, plan.left + letter * 1.25, plan.top + plan.h * 0.52)
  drawArrow(pen, plan)
}

/** The largest title that fits, and the room it takes with the line and the button. */
export function planWords(pen: Pen, piece: Banner, { box, middle }: { box: Box; middle: boolean }) {
  const { rows, size, w } = fitWords(pen, piece, box)
  const { line, call } = partsOf(piece, box, size)
  const h = rows.length * size * 1.03 + line * 1.9 + call * 3.6
  const left = middle ? box.x + box.w / 2 : box.x
  const part: Part = { x: middle ? left : left + w / 2, y: box.y + box.h / 2, w, h }
  return { rows, size, line, call, left, middle, part }
}
/** With `aside`, the words go in that list instead of the picture, for an SVG. */
export function drawWords(
  pen: Pen,
  piece: Banner,
  tones: Tones,
  { plan, aside }: { plan: ReturnType<typeof planWords>; aside?: Word[] },
) {
  const write: Write = (text, x, y) => {
    if (aside) aside.push(wordOf(pen, text, x, y))
    else pen.fillText(text, x, y)
  }
  const { rows, size, line, call, left: x, middle, part } = plan
  let y = part.y - part.h / 2
  pen.textAlign = middle ? 'center' : 'left'
  pen.textBaseline = 'middle'
  pen.fillStyle = tones.text
  setFont(pen, 740, size)
  for (const row of rows) {
    write(row, x, y + size * 0.52)
    y += size * 1.03
  }
  if (piece.line) {
    setFont(pen, 520, line)
    pen.fillStyle = tones.soft
    write(piece.line, x, y + line * 1.05)
    y += line * 1.9
  }
  if (piece.call) drawButton(pen, piece, { tones, write }, { x, y, letter: call, middle })
}
