// From the choices of a person to a picture on a canvas, then to a file.
import { zoomOf } from './canvas/icon'
import {
  bannerOf,
  cutOf,
  isLettered,
  roomOf,
  sheetOf,
  signOfChoice,
  vectorOf,
  type Choices,
  type FileType,
  type Subject,
} from './choices'
import { fileOf } from './files'
import { flatFont } from './flat/letters'
import type { Frame } from './layers'
import type { Size } from './model'
import { loadSigns, themeGround } from './pictures'
import type { Sheet } from './sheet'
import { paintSign, signSvg } from './sign'
import type { Studio } from './studio'
import { paintFlat, svgOf, svgOver, type Aside } from './svg'

export interface Press {
  choices: Choices
  /** The engine in 3D. It comes later, or never: MAIDAF is drawn without it. */
  studio?: Studio
}
export interface Job extends Subject {
  size: Size & { max?: number }
}
interface Way {
  scale?: number
  aside?: Aside
  keep?: boolean
  /** Another arrangement than the one of the person. */
  sheet?: Sheet
}
const flatZoom = ({ pad = 1 }: Size) => ({ by: pad })
/** How a drawing leaves room around its subject, for the hand that moves it. */
export const jobZoom = ({ choices }: Press, { who, what, size }: Job) =>
  who === 'moncef' && what === 'icon' ? zoomOf(choices.icon, size) : flatZoom(size)

/** Draws, and says where each layer is. */
export async function paintJob(press: Press, target: HTMLCanvasElement, job: Job, way: Way = {}): Promise<Frame[]> {
  const { choices, studio } = press
  const { who, what, size } = job
  const { scale = 1, sheet = sheetOf(choices, job, size) } = way
  const full = { w: Math.round(size.w * scale), h: Math.round(size.h * scale) }
  if (what === 'sign') {
    if (who === 'maidaf') await flatFont()
    return paintSign(target, { mark: signOfChoice(choices, who), full, sheet })
  }
  if (who === 'maidaf') {
    await flatFont()
    return paintFlat(target, vectorOf(choices, job, size)!, { sheet, scale, zoom: flatZoom(size) })
  }
  const [ground] = await Promise.all([themeGround(sheet.dress, full), loadSigns(sheet.layers)])
  const order = { ...way, sheet, dress: sheet.dress, ground }
  if (what === 'icon') return studio!.icon(target, { ...choices.icon, look: choices.light }, size, order)
  return studio!.banner(target, bannerOf(choices, what), roomOf(choices, size), order)
}

export async function drawSvg(press: Press, job: Job) {
  const { choices } = press
  const sheet = sheetOf(choices, job, job.size)
  if (job.what === 'sign') return signSvg({ mark: signOfChoice(choices, job.who), full: job.size, sheet })
  if (!isLettered(choices, job)) return svgOf(vectorOf(choices, job, job.size)!, sheet, jobZoom(press, job))
  const picture = document.createElement('canvas')
  const aside: Aside = { words: [] }
  const cut = cutOf(sheet.layers)
  const [under, over] = [sheet.layers.slice(0, cut + 1), sheet.layers.slice(cut + 1)]
  const lettered = under.at(-1)?.kind === 'words'
  await paintJob(press, picture, job, {
    scale: 2,
    sheet: { ...sheet, layers: under },
    ...(lettered && { aside }),
  })
  await loadSigns(over)
  return svgOver(picture, aside, { ...sheet, layers: over }, job.size)
}
/** The file, and the kind it really has: a PNG that is too heavy becomes a JPG. */
export async function makeFile(press: Press, job: Job, type: FileType) {
  if (type === 'svg') return { blob: new Blob([await drawSvg(press, job)], { type: 'image/svg+xml' }), type }
  const target = document.createElement('canvas')
  await paintJob(press, target, job)
  return fileOf(target, job.size.max, type)
}
