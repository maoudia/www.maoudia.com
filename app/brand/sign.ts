// A sign of the brand alone, on a theme or on nothing: the same place on the canvas and in the SVG.
import { isThemed, themeOf } from './dress'
import { short } from './flat/letters'
import { groundShapes, svgBox } from './ground'
import { signPart, type Frame, type Sides } from './layers'
import { loadSign, loadSigns, signOf, themeGround } from './pictures'
import { layerTags, paintLayers, pose, poseTag, signTag, type Sheet } from './sheet'
import { textFace } from './svg'

export const srcOf = ({ full, file }: Pick<Mark, 'full' | 'file'>) => full ?? file
interface SignOrder {
  mark: Mark
  full: Sides
  sheet: Sheet
}
const load = ({ mark, sheet }: SignOrder) => Promise.all([loadSign(srcOf(mark)), loadSigns(sheet.layers)])

export async function paintSign(target: HTMLCanvasElement, order: SignOrder): Promise<Frame[]> {
  const { mark, full, sheet } = order
  const [ground] = await Promise.all([themeGround(sheet.dress, full), load(order)])
  Object.assign(target, { width: full.w, height: full.h })
  const pen = target.getContext('2d')!
  const part = signPart(mark, full, Boolean(ground))
  if (ground) pen.drawImage(ground, 0, 0, full.w, full.h)
  const paint = (layer: Sheet['layers'][number]) => {
    pose(pen, layer, part, full)
    pen.imageSmoothingQuality = 'high'
    pen.drawImage(signOf(srcOf(mark)).board, part.x - part.w / 2, part.y - part.h / 2, part.w, part.h)
  }
  return paintLayers({ pen, full, sheet }, { art: { ...part, paint } })
}
export async function signSvg(order: SignOrder) {
  const { mark, full, sheet } = order
  await load(order)
  const themed = isThemed(sheet.dress)
  const part = signPart(mark, full, themed)
  const ground = themed ? groundShapes(themeOf(sheet.dress!), sheet.dress!.pattern, full) : ''
  const drawn = `<g transform="translate(${short(part.x)} ${short(part.y)})">${signTag(srcOf(mark), part)}</g>`
  const tags = layerTags({ full, sheet }, (layer) => poseTag(layer, part, full, drawn))
  return svgBox(full, `${await textFace(sheet)}${ground}${tags}`)
}
