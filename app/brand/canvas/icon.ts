// An icon, drawn flat: its ground, then its subject.
import { isThemed } from '../dress'
import type { Part } from '../layers'
import { moods, type Icon, type Size } from '../model'
import { paintLayers, pose, type Sheet, type Zoom } from '../sheet'
import { ringInks } from '../vector'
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

/** The room around the subject. A portrait stands on the bottom edge. */
export function zoomOf({ subject }: Pick<Icon, 'subject'>, size: Size): Zoom {
  const portrait = subject === 'portrait'
  // The cut of the photo stays outside of what a phone shows.
  return { by: size.layer && portrait ? 0.7 : (size.pad ?? 1), foot: portrait && !size.layer }
}

function drawRings(pen: Pen, width: number, [warm, cold]: readonly [string, string]) {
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
  ring(29.5, warm)
  ring(14.5, cold)
  ring(29.5, warm, Math.PI * 1.03, Math.PI * 1.25)
}

/** The subject, and the room it takes. */
function subjectOf(width: number, piece: Icon, { grounded, bust, heads }: Pictures & { grounded: boolean }) {
  const place = (image: HTMLImageElement, high: number, top: number) => {
    const wide = (high * width * image.width) / image.height
    const part: Part = { x: width / 2, y: width * (top + high / 2), w: wide, h: high * width }
    return { image, part }
  }
  // The whole head stays inside the circle that the networks cut.
  if (piece.subject === 'portrait') return place(bust, 0.9, 0.1)
  if (piece.subject === 'rings')
    return { part: { x: width / 2, y: width / 2, w: width * 0.72, h: width * 0.46 } satisfies Part }
  const high = grounded ? 0.84 : 1
  return place(heads[moods.indexOf(piece.mood)]!, high, (1 - high) / 2 + 0.01)
}

interface IconOrder {
  pictures: Pictures
  sheet: Sheet
  ground?: HTMLImageElement
}
export function drawIcon(target: HTMLCanvasElement, piece: Icon, size: Size, { pictures, sheet, ground }: IconOrder) {
  const width = size.w
  target.width = target.height = width
  const pen = target.getContext('2d')!
  const shape = size.as ?? piece.shape
  const back = groundOf(piece, size)
  const themed = back !== 'none' && isThemed(sheet.dress)
  pen.save()
  if (shape !== 'square' && !size.solid) cutShape(pen, width, shape)
  if (themed || back === 'sky') drawSky(pen, { w: width, h: width }, piece.look, { dress: sheet.dress, ground })
  else if (back === 'duo') drawDuo(pen, width, piece.look.material)
  const { image, part } = { image: undefined, ...subjectOf(width, piece, { grounded: back !== 'none', ...pictures }) }
  const full = { w: width, h: width }
  const frames = paintLayers(
    { pen, full, sheet, zoom: zoomOf(piece, size) },
    {
      art: {
        ...part,
        paint(layer) {
          pose(pen, layer, part, full)
          if (image) pen.drawImage(image, part.x - part.w / 2, part.y - part.h / 2, part.w, part.h)
          else drawRings(pen, width, ringInks(back === 'duo' || themed, sheet.dress))
        },
      },
    },
  )
  pen.restore()
  return frames
}
