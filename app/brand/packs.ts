// The ZIP files of the studio: every size of a kind, the icons of an app, or a whole brand.
import { companions, pieces, platforms, type File, type Platform } from './app-icons'
import { appOf, bytesOf, guideTo, originals, readme, type Owner } from './bundle'
import { drawingName, fileTypesOf, vectorOf, type FileType, type Subject } from './choices'
import { drawSvg, makeFile, type Job, type Press } from './press'
import { zip } from './zip'

export interface Workshop {
  press: Press
  lang: Lang
  progress: (done: number, all: number) => void
}
interface Pack {
  name: string
  blob: Blob
}
const FOLDERS = { banner: 'banners', icon: 'icons', wall: 'wallpapers', sign: 'signs' } as const
const PLATFORM_NAMES = { apple: 'ios', android: 'android', web: 'web', windows: 'windows' } as const
const nameOf = (who: Owner) => (who === 'maidaf' ? 'maidaf' : 'maoudia')

/** Says how far the work is, and lets the page show it. */
async function tell({ progress }: Workshop, done: number, all: number) {
  progress(done, all)
  await new Promise((next) => setTimeout(next))
}

/** Every size of each kind, in one folder per kind and per group. */
async function drawSizes(shop: Workshop, subjects: (Subject & { group?: string })[], type: FileType) {
  const files: File[] = []
  const all = subjects.flatMap(({ who, what, group }) =>
    formats[what].filter((format) => !group || format.group === group).map((size) => ({ who, what, size })),
  )
  for (const [i, job] of all.entries()) {
    await tell(shop, i + 1, all.length)
    const drawable = type !== 'svg' || fileTypesOf(shop.press.choices, job, job.size).includes('svg')
    const made = await makeFile(shop.press, job, drawable ? type : 'png')
    const { group, id } = job.size
    files.push({ name: `${FOLDERS[job.what]}/${group}/${id}.${made.type}`, bytes: await bytesOf(made.blob) })
  }
  return files
}

/** The icons of an app, in the folders its tools read. */
async function drawAppIcons(shop: Workshop, who: Owner, list: readonly Platform[]) {
  const files: File[] = []
  const all = list.flatMap(pieces)
  const whole = { who, what: 'icon', size: { w: 512, h: 512 } } as const
  const svg = vectorOf(shop.press.choices, whole, whole.size) && (await drawSvg(shop.press, whole))
  for (const [i, { name, size }] of all.entries()) {
    await tell(shop, i + 1, all.length)
    const { blob } = await makeFile(shop.press, { who, what: 'icon', size }, 'png')
    files.push({ name, bytes: await bytesOf(blob) })
  }
  return [...files, ...list.flatMap((platform) => companions(platform, files, { ...appOf(who), svg }))]
}

/** The banners and wallpapers of MAIDAF, as vectors. */
async function drawVectors({ press }: Workshop, who: Owner) {
  const files: File[] = []
  for (const what of ['banner', 'wall'] as const)
    for (const format of formats[what]) {
      const svg = await drawSvg(press, { who, what, size: format })
      files.push({ name: `${FOLDERS[what]}/svg/${format.id}.svg`, bytes: await bytesOf(new Blob([svg])) })
    }
  return files
}
async function drawBrand(shop: Workshop, who: Owner): Promise<File[]> {
  const subjects = [
    { who, what: 'banner' },
    { who, what: 'icon', group: 'net' },
    { who, what: 'wall' },
  ] as const
  const drawn = await drawSizes(shop, [...subjects], 'png')
  const vectors = who === 'maidaf' ? await drawVectors(shop, who) : []
  const apps = await drawAppIcons(shop, who, platforms)
  return [
    readme(who, shop.lang),
    ...drawn,
    ...vectors,
    ...apps.map((file) => ({ ...file, name: `apps/${file.name}` })),
    ...(await originals(who)),
  ]
}

export async function oneFile({ press, lang }: Workshop, job: Job & { id: string }, type: FileType): Promise<Pack> {
  const { blob, type: made } = await makeFile(press, job, type)
  const { w, h } = job.size
  return { blob, name: `${nameOf(job.who)}-${drawingName(press.choices, job)}-${job.id}-${w}x${h}-${lang}.${made}` }
}
export async function sizesPack(shop: Workshop, subject: Subject, type: FileType): Promise<Pack> {
  const name = `${nameOf(subject.who)}-${FOLDERS[subject.what]}-${shop.lang}.zip`
  return { name, blob: zip(await drawSizes(shop, [subject], type)) }
}
export async function appPack(shop: Workshop, who: Owner, list: readonly Platform[]): Promise<Pack> {
  const suffix = list.length > 1 ? '' : `-${PLATFORM_NAMES[list[0]!]}`
  const files = [guideTo(list, shop.lang), ...(await drawAppIcons(shop, who, list))]
  return { name: `${nameOf(who)}-app-icons${suffix}.zip`, blob: zip(files) }
}
/** Everything of one brand, or of both with a folder for each. */
export async function brandPack(shop: Workshop, owners: Owner[]): Promise<Pack> {
  const files: File[] = []
  for (const who of owners) {
    const folder = owners.length > 1 ? `${nameOf(who)}/` : ''
    files.push(...(await drawBrand(shop, who)).map((file) => ({ ...file, name: folder + file.name })))
  }
  return { name: `${owners.map(nameOf).join('-')}-kit-${shop.lang}.zip`, blob: zip(files) }
}
