// A sign of the brand as a file: its ground, a width, and the kind that was asked.
import { fileOf } from './files'
import { svgBox } from './ground'
import { svgPicture } from './pictures'

interface MarkOrder {
  file: string
  plan: MarkPlan
  /** A hex colour, `none`, or the shapes of a theme. */
  ground: string
  type: 'svg' | 'png' | 'webp' | 'jpg'
}

const svgSource = async ({ file, plan, ground }: MarkOrder) => markSvg(await (await fetch(file)).text(), plan, ground)

async function drawPhoto(pen: CanvasRenderingContext2D, image: HTMLImageElement, { plan, ground }: MarkOrder) {
  const { w, h, x, y, dw, dh, round = 0 } = plan
  pen.beginPath()
  pen.roundRect(0, 0, w, h, round)
  pen.clip()
  if (ground.startsWith('<')) pen.drawImage(await svgPicture(svgBox({ w, h }, ground)), 0, 0, w, h)
  else if (ground !== 'none') {
    pen.fillStyle = ground
    pen.fillRect(0, 0, w, h)
  }
  pen.imageSmoothingQuality = 'high'
  pen.drawImage(image, x, y, dw, dh)
}

export async function markFile(order: MarkOrder) {
  const { file, plan, type } = order
  if (type === 'svg') return { blob: new Blob([await svgSource(order)], { type: 'image/svg+xml' }), type }
  const { w, h } = plan
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const pen = canvas.getContext('2d')!
  const image = new Image()
  // An SVG is drawn at its final size: scaled up later, it would be soft.
  const vector = file.endsWith('.svg')
  image.src = vector ? `data:image/svg+xml,${encodeURIComponent(await svgSource(order))}` : file
  await image.decode()
  if (vector) pen.drawImage(image, 0, 0, w, h)
  else await drawPhoto(pen, image, order)
  return fileOf(canvas, Infinity, type)
}
