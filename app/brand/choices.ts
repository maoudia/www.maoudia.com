// What a person chose in the studio, and what follows from it. Rules only: nothing is drawn here.
import type { Owner } from './bundle'
import { arts, tints } from './flat/art'
import { moods, scenes, type Banner, type Icon, type Size } from './model'
import { flatBanner, flatIcon, ringsIcon, type Drawing, type FlatBanner, type FlatIcon } from './vector'

type StudioWords = (typeof studioText)[Lang]
type Scene = Banner['scene']
export type FileType = 'svg' | 'png' | 'webp' | 'jpg'
export const KIND_ICONS: Record<StudioKind, string> = {
  banner: 'i-lucide-gallery-horizontal',
  icon: 'i-lucide-app-window',
  wall: 'i-lucide-smartphone',
}
/** One kind of drawing, of one brand. */
export interface Subject {
  who: Owner
  what: StudioKind
}
export interface Choices {
  banner: Omit<Banner, 'look'>
  icon: Omit<Icon, 'look'>
  flat: FlatBanner
  flatIcon: FlatIcon
  /** The light of the studio. It starts as the one of the site, then has its own life. */
  light: Look
  /** The person wrote their own words: a new scene keeps them. */
  mine: boolean
  /** A wallpaper has no words, unless a person wants them. */
  talk: boolean
  /** The profile picture covers a corner of some banners: keep its place free. */
  room: boolean
}

const sceneWords = (text: StudioWords, scene: Scene) => {
  const { title, line } = text.scenes[scene]
  return { title, line }
}
export const startChoices = (text: StudioWords): Choices => ({
  banner: { scene: 'duo', mood: 'wink', ...sceneWords(text, 'duo'), call: text.calls[0]! },
  icon: { subject: 'symbiose', ground: 'duo', shape: 'square', mood: 'wink' },
  flat: {
    art: 'mark',
    tint: 'blue',
    title: text.maidaf.titles[0]!,
    line: text.maidaf.line,
    call: text.maidaf.calls[0]!,
  },
  flatIcon: { tint: 'blue', shape: 'square' },
  light: { ...defaultLook },
  mine: false,
  talk: false,
  room: true,
})

/** The words a scene would have: its own, or the ones of the person. */
export const wordsFor = ({ mine, banner }: Choices, text: StudioWords, scene: Scene) =>
  mine ? { title: banner.title, line: banner.line } : sceneWords(text, scene)
export function pickScene(choices: Choices, text: StudioWords, scene: Scene) {
  choices.banner = { ...choices.banner, scene, ...wordsFor(choices, text, scene) }
}
export function resetWords(choices: Choices, text: StudioWords, who: Owner) {
  choices.mine = false
  if (who === 'maidaf') Object.assign(choices.flat, { title: text.maidaf.titles[0], line: text.maidaf.line })
  else pickScene(choices, text, choices.banner.scene)
}

const any = <T>(all: readonly T[]) => all[Math.floor(Math.random() * all.length)]!
function surpriseFlat(choices: Choices, text: StudioWords, what: StudioKind) {
  const colors = Object.keys(tints) as (keyof typeof tints)[]
  if (what === 'icon') {
    choices.flatIcon = { ...choices.flatIcon, tint: any(colors) }
    return
  }
  choices.flat = {
    ...choices.flat,
    art: any(arts),
    tint: any(colors),
    title: choices.mine ? choices.flat.title : any(text.maidaf.titles),
  }
}
export function surprise(choices: Choices, text: StudioWords, { who, what }: Subject) {
  if (who === 'maidaf') {
    surpriseFlat(choices, text, what)
    return
  }
  const hue = () => (Math.random() < 0.5 ? 0 : Math.random() * 360)
  choices.light = { ...choices.light, hour: Math.random() * 24, hue: hue() }
  if (what === 'icon') {
    const subject = any(['symbiose', 'portrait', 'rings'] as const)
    choices.icon = { ...choices.icon, subject, ground: any(['duo', 'sky'] as const), mood: any(moods) }
    return
  }
  pickScene(choices, text, any(scenes))
  choices.banner.mood = any(moods)
  choices.banner.call = any(text.calls)
}

const quiet = <T extends FlatBanner | Choices['banner']>(piece: T, { talk }: Choices, what: StudioKind): T =>
  what === 'wall' && !talk ? { ...piece, title: '', line: '', call: '' } : piece
/** The banner as it is drawn: a wallpaper loses its words. */
export const bannerOf = (choices: Choices, what: StudioKind): Banner => ({
  ...quiet(choices.banner, choices, what),
  look: choices.light,
})
/** Without the place of the profile picture, when the person does not want it. */
export const roomOf = ({ room }: Choices, size: Size): Size => (room ? size : { ...size, photo: undefined })

/** The drawing as a vector, when it is one: all of MAIDAF, and the two rings. */
export function vectorOf(choices: Choices, { who, what }: Subject, size: Size): Drawing | undefined {
  if (who === 'maidaf' && what === 'icon') return flatIcon(choices.flatIcon, size)
  if (who === 'maidaf') return flatBanner(quiet(choices.flat, choices, what), roomOf(choices, size))
  const { subject, ground, shape } = choices.icon
  if (what !== 'icon' || subject !== 'rings' || ground === 'sky') return
  if (size.layer) return ringsIcon('none', shape, size)
  return ringsIcon(size.solid ? 'duo' : ground, shape, size)
}
/** A banner with words has an SVG too: its letters are vectors, above the picture of the scene. */
export function isLettered(choices: Choices, { who, what }: Subject) {
  if (who === 'maidaf' || what === 'icon') return false
  const { title, line, call } = quiet(choices.banner, choices, what)
  return Boolean(title || line || call)
}
function seesThrough(choices: Choices, { who, what }: Subject, size: Size) {
  if (what !== 'icon') return false
  const { shape, ground } =
    who === 'maidaf' ? { shape: choices.flatIcon.shape, ground: choices.flatIcon.tint } : choices.icon
  return shape !== 'square' || Boolean(size.layer) || ground === 'none'
}
/** The kinds of file that make sense for this drawing. A JPG has no transparency. */
export function fileTypesOf(choices: Choices, subject: Subject, size: Size): FileType[] {
  const letters = Boolean(vectorOf(choices, subject, size)) || isLettered(choices, subject)
  return [
    ...(letters ? (['svg'] as const) : []),
    'png',
    'webp',
    ...(seesThrough(choices, subject, size) ? [] : (['jpg'] as const)),
  ]
}
/** What the drawing shows, for the name of its file. */
export function drawingName({ banner, icon, flat, flatIcon }: Choices, { who, what }: Subject) {
  if (who === 'maidaf') return what === 'icon' ? flatIcon.tint : flat.art
  return what === 'icon' ? icon.subject : banner.scene
}
