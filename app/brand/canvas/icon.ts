// An icon, drawn flat: its ground, then its subject.
import { moods, type Icon, type Size } from '../model'
import { drawSky } from './sky'
import { BLUE, ORANGE } from './tones'

type Pen = CanvasRenderingContext2D
export interface Pictures {
  bust: HTMLImageElement
  /** One for each mood, in the order of `moods`. */
  heads: HTMLImageElement[]
}
interface Plate {
  x: number
  y: number
  side: number
  turn: number
  fill: string | CanvasGradient
  line: string
}

function groundOf(piece: Icon, size: Size): Icon['ground'] {
  if (size.layer) return 'none'
  return piece.ground === 'none' && size.solid ? 'duo' : piece.ground
}

function cutShape(pen: Pen, width: number, shape: Icon['shape']) {
  pen.beginPath()
  pen.roundRect(0, 0, width, width, shape === 'circle' ? width / 2 : width * 0.225)
  pen.clip()
}

function drawPlate(pen: Pen, width: number, material: Look['material'], { x, y, side, turn, fill, line }: Plate) {
  const wide = side * width
  pen.save()
  pen.translate(x * width, y * width)
  pen.rotate(turn)
  pen.beginPath()
  pen.roundRect(-wide / 2, -wide / 2, wide, wide, wide * 0.22)
  if (material === 'soft') {
    pen.shadowColor = '#00000055'
    pen.shadowBlur = width * 0.06
  }
  pen.fillStyle = fill
  pen.fill()
  pen.shadowColor = 'transparent'
  pen.strokeStyle = line
  pen.lineWidth = width * 0.006
  if (material === 'glass') pen.stroke()
  pen.restore()
}

/** The orange ground, with the blue plate in front. */
function drawDuo(pen: Pen, width: number, material: Look['material']) {
  const slope = (from: string, to: string) => {
    const fade = pen.createLinearGradient(0, 0, width * 0.25, width)
    fade.addColorStop(0, from)
    fade.addColorStop(1, to)
    return fade
  }
  pen.fillStyle = material === 'matte' ? ORANGE : slope('#ffb067', '#ff6a13')
  pen.fillRect(0, 0, width, width)
  if (material === 'glass')
    drawPlate(pen, width, material, { x: 0.2, y: 0.62, side: 0.95, turn: -0.25, fill: '#ffffff30', line: '#ffffff80' })
  const fill = material === 'matte' ? BLUE : slope('#60a5fa', '#1d4ed8')
  drawPlate(pen, width, material, { x: 1, y: 0.66, side: 1.02, turn: 0.22, fill, line: '#ffffff90' })
}

/** Leaves room around the subject. A portrait stands on the bottom edge. */
function padSubject(pen: Pen, width: number, piece: Icon, size: Size) {
  const portrait = piece.subject === 'portrait'
  // The cut of the photo stays outside of what a phone shows.
  const pad = size.layer && portrait ? 0.7 : (size.pad ?? 1)
  if (pad >= 1) return
  const left = width * (1 - pad)
  pen.translate(left / 2, left / (portrait && !size.layer ? 1 : 2))
  pen.scale(pad, pad)
}

function drawPicture(pen: Pen, width: number, image: HTMLImageElement, { high, top }: { high: number; top: number }) {
  const wide = (high * width * image.width) / image.height
  pen.drawImage(image, width * 0.5 - wide / 2, width * top, wide, high * width)
}

function drawRings(pen: Pen, width: number, onDuo: boolean) {
  const unit = (width * 0.72) / 44
  const left = width * 0.14
  const top = (width - 28 * unit) / 2
  const ring = (x: number, color: string, from = 0, to = 7) => {
    pen.beginPath()
    pen.arc(left + x * unit, top + 14 * unit, 10.5 * unit, from, to)
    pen.strokeStyle = color
    pen.lineWidth = 5.5 * unit
    pen.stroke()
  }
  const warm = onDuo ? '#ffffff' : ORANGE
  const cold = onDuo ? '#dbeafe' : BLUE
  ring(29.5, warm)
  ring(14.5, cold)
  ring(29.5, warm, Math.PI * 1.03, Math.PI * 1.25)
}

function drawSubject(pen: Pen, width: number, piece: Icon, { ground, bust, heads }: Pictures & Pick<Icon, 'ground'>) {
  // The whole head stays inside the circle that the networks cut.
  if (piece.subject === 'portrait') drawPicture(pen, width, bust, { high: 0.9, top: 0.1 })
  else if (piece.subject === 'symbiose') {
    const high = ground === 'none' ? 1 : 0.84
    drawPicture(pen, width, heads[moods.indexOf(piece.mood)]!, { high, top: (1 - high) / 2 + 0.01 })
  } else drawRings(pen, width, ground === 'duo')
}

export function drawIcon(target: HTMLCanvasElement, piece: Icon, size: Size, pictures: Pictures) {
  const width = size.w
  target.width = target.height = width
  const pen = target.getContext('2d')!
  const shape = size.as ?? piece.shape
  const ground = groundOf(piece, size)
  pen.save()
  if (shape !== 'square' && !size.solid) cutShape(pen, width, shape)
  if (ground === 'sky') drawSky(pen, width, width, piece.look)
  if (ground === 'duo') drawDuo(pen, width, piece.look.material)
  if (!size.bare) {
    padSubject(pen, width, piece, size)
    drawSubject(pen, width, piece, { ground, ...pictures })
  }
  pen.restore()
}
