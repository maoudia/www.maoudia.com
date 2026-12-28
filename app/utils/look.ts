export const materials = ['glass', 'soft', 'matte'] as const
export interface Look {
  material: (typeof materials)[number]
  /** Time of day, 0 to 24. It sets the sky, the direction of the light, and day or night. */
  hour: number
  /** Turns every color of the sky, 0 to 360. */
  hue: number
  /** How thick the material is, 0 to 1: blur and refraction for glass, relief for soft. */
  depth: number
  /** How much things move, 0 to 1. */
  energy: number
  /** Size of the text: 1 is normal. */
  text: number
  /** Darker words, clear edges, no see-through. */
  contrast: boolean
  /** The hour of the site is the hour of the visitor. */
  real: boolean
}
export const TEXT_SIZES = [1, 1.1, 1.2]
/** The hour on the clock of the visitor, 0 to 24. */
export const hourNow = () => {
  const now = new Date()
  return now.getHours() + now.getMinutes() / 60
}
export const defaultLook: Look = {
  material: 'glass',
  hour: 10,
  hue: 0,
  depth: 0.6,
  energy: 0.6,
  text: 1,
  contrast: false,
  real: false,
}
export const LOOK_KEY = 'look'
export const isNight = (hour: number) => hour < 6 || hour >= 19.5

/** The variants of each material. None of them touches the motion: that is a choice of the person. */
export const variants = {
  glass: {
    day: [10, 0, 0.6],
    dawn: [6.6, 0, 0.85],
    lagoon: [10, 315, 0.7],
    dusk: [19.6, 0, 0.8],
    night: [23, 0, 0.5],
    aurora: [23, 250, 0.75],
  },
  soft: {
    clay: [9, 0, 0.7],
    sand: [15, 0, 0.6],
    mint: [10, 275, 0.6],
    lilac: [10, 55, 0.65],
    slate: [23, 0, 0.6],
    ember: [1, 120, 0.7],
  },
  matte: {
    paper: [12, 0, 0.2],
    kraft: [15, 330, 0.4],
    terracotta: [19.3, 0, 0.5],
    poster: [10, 120, 0.6],
    ink: [23, 0, 0.3],
    blueprint: [22, 330, 0.4],
  },
} as const satisfies Record<Look['material'], Record<string, readonly [hour: number, hue: number, depth: number]>>
export type Variant = { [M in Look['material']]: keyof (typeof variants)[M] }[Look['material']]
/** The variants of one material, as looks. */
export const variantsOf = (material: Look['material']) =>
  (Object.entries(variants[material]) as [Variant, readonly [number, number, number]][]).map(
    ([id, [hour, hue, depth]]) => ({ id, look: { material, hour, hue, depth } }),
  )
/** The variant that is on, until a dial moves away from it. */
export const wears = (look: Look, one: Pick<Look, 'hour' | 'hue'>) =>
  Math.abs(one.hour - look.hour) < 0.05 && Math.abs(one.hue - look.hue) < 1

/**
 * Writes a look on the page as CSS variables.
 * Its source also runs in the head before the first paint, so it uses nothing from outside.
 */
export function applyLook(look: Look, root: HTMLElement) {
  type Color = [lightness: number, chroma: number, hue: number]
  type Moment = [hour: number, base: Color, first: Color, second: Color, third: Color]
  // Per hour: base, then three lights. Lightness, chroma, hue.
  const day: Moment[] = [
    [6, [0.93, 0.03, 40], [0.82, 0.12, 45], [0.8, 0.1, 350], [0.82, 0.08, 265]],
    [10, [0.955, 0.013, 245], [0.83, 0.095, 240], [0.88, 0.08, 62], [0.86, 0.07, 205]],
    [15, [0.955, 0.016, 90], [0.85, 0.09, 225], [0.88, 0.1, 75], [0.87, 0.06, 180]],
    [19.5, [0.91, 0.04, 40], [0.78, 0.14, 40], [0.74, 0.13, 5], [0.74, 0.1, 290]],
  ]
  const night: Moment[] = [
    [19.5, [0.27, 0.06, 305], [0.52, 0.17, 25], [0.44, 0.16, 330], [0.42, 0.13, 275]],
    [22, [0.2, 0.04, 275], [0.42, 0.15, 270], [0.36, 0.11, 235], [0.36, 0.13, 320]],
    [27, [0.19, 0.035, 260], [0.38, 0.12, 250], [0.34, 0.09, 200], [0.32, 0.1, 290]],
    [30, [0.25, 0.05, 300], [0.48, 0.14, 350], [0.42, 0.12, 30], [0.38, 0.1, 270]],
  ]
  const dark = look.hour < 6 || look.hour >= 19.5
  const hour = look.hour < 6 ? look.hour + 24 : look.hour
  const keys = dark ? night : day
  const at = Math.max(
    0,
    keys.findIndex((key, i) => i < keys.length - 1 && hour <= keys[i + 1]![0]),
  )
  const [from, to] = [keys[at]!, keys[at + 1]!]
  const mix = Math.min(1, Math.max(0, (hour - from[0]) / (to[0] - from[0])))
  const color = (i: 1 | 2 | 3 | 4) => {
    const [start, end] = [from[i], to[i]]
    const turn = ((end[2] - start[2] + 540) % 360) - 180
    return `oklch(${(start[0] + (end[0] - start[0]) * mix).toFixed(3)} ${(start[1] + (end[1] - start[1]) * mix).toFixed(3)} ${((start[2] + turn * mix + look.hue + 360) % 360).toFixed(1)})`
  }
  // The sun crosses from left to right during the day, the moon does the same at night.
  const across = Math.PI * (dark ? (hour - 19.5) / 10.5 : (hour - 6) / 13.5)
  const set = (name: string, value: string | number) => root.style.setProperty(name, String(value))
  set('--ground', color(1))
  set('--sky-a', color(2))
  set('--sky-b', color(3))
  set('--sky-c', color(4))
  set('--sx', (-Math.cos(across)).toFixed(3))
  set('--sy', (-0.35 - 0.65 * Math.sin(across)).toFixed(3))
  set(
    '--sun',
    `${((Math.atan2(-Math.cos(across), 0.35 + 0.65 * Math.sin(across)) * 180) / Math.PI + 180).toFixed(1)}deg`,
  )
  set('--hue', look.hue)
  set('--depth', look.depth)
  set('--energy', look.energy)
  root.dataset.material = look.material
  root.dataset.still = String(look.energy === 0)
  root.dataset.contrast = look.contrast ? 'high' : 'normal'
  root.style.fontSize = look.text === 1 ? '' : `${look.text * 100}%`
  root.classList.toggle('dark', dark)
  root.classList.toggle('light', !dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
}

/** Runs before the first paint. */
export const lookScript = `(()=>{let l=${JSON.stringify(defaultLook).replaceAll('<', '\\u003c')};try{l={...l,...JSON.parse(localStorage.getItem('${LOOK_KEY}')||'{}')}}catch{}if(l.real){const n=new Date();l.hour=n.getHours()+n.getMinutes()/60}try{(${applyLook.toString()})(l,document.documentElement)}catch{}})()`

/** Keeps the valid parts of a look that comes from storage or from an agent. */
export function cleanLook(value: unknown): Partial<Look> {
  const input = (value ?? {}) as Record<string, unknown>
  const number = (key: string, max: number) => {
    const given = Number(input[key])
    return input[key] !== undefined && input[key] !== '' && Number.isFinite(given)
      ? { [key]: Math.min(max, Math.max(0, given)) }
      : {}
  }
  return {
    ...(materials.includes(input.material as Look['material']) && { material: input.material as Look['material'] }),
    ...number('hour', 24),
    ...number('hue', 360),
    ...number('depth', 1),
    ...number('energy', 1),
    ...(TEXT_SIZES.includes(input.text as number) && { text: input.text as number }),
    ...(typeof input.contrast === 'boolean' && { contrast: input.contrast }),
    ...(typeof input.real === 'boolean' && { real: input.real }),
  }
}

/** A CSS color variable as rrggbb, for libraries that only read that. */
export function cssHex(name: string, under?: string, share = 1) {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!
  const fill = (one: string) => {
    pen.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(one).trim()
    pen.fillRect(0, 0, 1, 1)
  }
  if (under) {
    fill(under)
    pen.globalAlpha = share
  }
  fill(name)
  return [...pen.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((part) => part.toString(16).padStart(2, '0')).join('')
}
