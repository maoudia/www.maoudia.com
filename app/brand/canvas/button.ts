import { INK, ORANGE, type Tones } from './tones'

type Pen = CanvasRenderingContext2D
export interface ButtonPlan {
  left: number
  top: number
  w: number
  h: number
  /** The size of its letters. */
  letter: number
}

function shape(pen: Pen, { left, top, w, h }: ButtonPlan, shift = 0) {
  pen.beginPath()
  pen.roundRect(left + shift, top + shift, w, h, h / 2)
}
function printed(pen: Pen, plan: ButtonPlan, tones: Tones) {
  pen.fillStyle = ORANGE
  shape(pen, plan, plan.letter * 0.22)
  pen.fill()
  pen.fillStyle = tones.text
  shape(pen, plan)
  pen.fill()
}
const SHINE = {
  glass: [
    [0, '#ffffff4d'],
    [0.48, '#ffffff14'],
    [0.53, '#ffffff00'],
    [1, '#ffffff2e'],
  ],
  soft: [
    [0, '#ffffff2b'],
    [1, '#00000030'],
  ],
} as const
function moulded(pen: Pen, plan: ButtonPlan, tones: Tones, material: keyof typeof SHINE) {
  const { top, h, letter } = plan
  pen.shadowColor = material === 'glass' ? tones.key : '#00000059'
  pen.shadowBlur = letter * 1.1
  pen.shadowOffsetY = letter * 0.45
  pen.fillStyle = tones.key
  shape(pen, plan)
  pen.fill()
  pen.shadowColor = 'transparent'
  const shine = pen.createLinearGradient(0, top, 0, top + h)
  for (const [at, color] of SHINE[material]) shine.addColorStop(at, color)
  pen.fillStyle = shine
  shape(pen, plan)
  pen.fill()
  if (material !== 'glass') return
  pen.strokeStyle = '#ffffff70'
  pen.lineWidth = Math.max(1, letter * 0.07)
  shape(pen, plan)
  pen.stroke()
}
/** The button without its words, in the material of the look. */
export function drawPill(pen: Pen, plan: ButtonPlan, tones: Tones, material: Look['material']) {
  pen.save()
  if (material === 'matte') printed(pen, plan, tones)
  else moulded(pen, plan, tones, material)
  pen.restore()
}
/** The arrow in its orange circle, at the end of the button. */
export function drawArrow(pen: Pen, { left, top, w, h }: ButtonPlan) {
  const x = left + w - h / 2
  const y = top + h / 2
  const radius = h * 0.33
  pen.fillStyle = ORANGE
  pen.beginPath()
  pen.arc(x, y, radius, 0, 7)
  pen.fill()
  pen.strokeStyle = INK
  pen.lineWidth = radius * 0.2
  pen.lineCap = pen.lineJoin = 'round'
  pen.beginPath()
  pen.moveTo(x - radius * 0.42, y)
  pen.lineTo(x + radius * 0.42, y)
  pen.moveTo(x + radius * 0.08, y - radius * 0.36)
  pen.lineTo(x + radius * 0.42, y)
  pen.lineTo(x + radius * 0.08, y + radius * 0.36)
  pen.stroke()
}
