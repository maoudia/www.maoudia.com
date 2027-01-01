// A sign of the brand as a file: its ground, a width, and the kind that was asked.
import { fileOf } from './files'
import { svgBox } from './ground'
import { svgPicture } from './pictures'

interface MarkOrder {
  mark: Mark
  /** A hex colour, `duo` for the two colours of the site, `none`, or the shapes of a theme. */
  ground: string
  width: number
  type: 'svg' | 'png' | 'webp' | 'jpg'
}

const svgSource = async ({ mark, width, ground }: MarkOrder) =>
  markSvg(await (await fetch(mark.file)).text(), mark, width, ground)

/** The two colours of the site, from corner to corner like `to bottom right` in CSS. */
function duoFade(pen: CanvasRenderingContext2D, w: number, h: number) {
  const share = (w * h) / (w * w + h * h)
  const [x, y] = [h * share, w * share]
  const fade = pen.createLinearGradient(w / 2 - x, h / 2 - y, w / 2 + x, h / 2 + y)
  fade.addColorStop(0, '#ffd9bd')
  fade.addColorStop(1, '#c9deff')
  return fade
}

async function drawPhoto(pen: CanvasRenderingContext2D, image: HTMLImageElement, { mark, width, ground }: MarkOrder) {
  const { w, h, x, y, dw, dh } = markPlan(mark, width, ground !== 'none')
  if (ground.startsWith('<')) pen.drawImage(await svgPicture(svgBox({ w, h }, ground)), 0, 0, w, h)
  else if (ground !== 'none') {
    pen.fillStyle = ground === 'duo' ? duoFade(pen, w, h) : ground
    pen.fillRect(0, 0, w, h)
  }
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(image, x, y, dw, dh)
}

export async function markFile(order: MarkOrder) {
  const { mark, width, ground, type } = order
  if (type === 'svg') return { blob: new Blob([await svgSource(order)], { type: 'image/svg+xml' }), type }
  const { w, h } = markPlan(mark, width, ground !== 'none')
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const pen = canvas.getContext('2d')!
  const image = new Image()
  // An SVG is drawn at its final size: scaled up later, it would be soft.
  const vector = mark.type === 'SVG'
  image.src = vector ? `data:image/svg+xml,${encodeURIComponent(await svgSource(order))}` : (mark.full ?? mark.file)
  await image.decode()
  if (vector) pen.drawImage(image, 0, 0, w, h)
  else await drawPhoto(pen, image, order)
  return fileOf(canvas, Infinity, type)
}
