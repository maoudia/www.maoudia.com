// From the choices of a person to a picture on a canvas, then to a file.
import { bannerOf, isLettered, roomOf, vectorOf, type Choices, type FileType, type Subject } from './choices'
import { fileOf } from './files'
import { flatFont } from './flat/letters'
import type { Size, Word } from './model'
import type { Studio } from './studio'
import { paintFlat, svgOf, svgOver } from './svg'

export interface Press {
  choices: Choices
  /** The engine in 3D. It comes later, or never: MAIDAF is drawn without it. */
  studio?: Studio
}
export interface Job extends Subject {
  size: Size & { max?: number }
}

/** With `aside`, the words go in that list instead of the picture. */
export async function paintJob(
  { choices, studio }: Press,
  target: HTMLCanvasElement,
  { who, what, size }: Job,
  { scale = 1, aside }: { scale?: number; aside?: Word[] } = {},
) {
  if (who === 'maidaf') {
    await flatFont()
    await paintFlat(target, vectorOf(choices, { who, what }, size)!, scale)
  } else if (what === 'icon') studio!.icon(target, { ...choices.icon, look: choices.light }, size)
  else studio!.banner(target, bannerOf(choices, what), roomOf(choices, size), { scale, aside })
}

async function drawSvg(press: Press, job: Job) {
  if (!isLettered(press.choices, job)) return svgOf(vectorOf(press.choices, job, job.size)!)
  const picture = document.createElement('canvas')
  const aside: Word[] = []
  await paintJob(press, picture, job, { scale: 2, aside })
  return svgOver(picture, aside, job.size)
}
/** The file, and the kind it really has: a PNG that is too heavy becomes a JPG. */
export async function makeFile(press: Press, job: Job, type: FileType) {
  if (type === 'svg') return { blob: new Blob([await drawSvg(press, job)], { type: 'image/svg+xml' }), type }
  const target = document.createElement('canvas')
  await paintJob(press, target, job)
  return fileOf(target, job.size.max, type)
}
