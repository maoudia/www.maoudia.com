export const materials = ['glass', 'soft', 'matte'] as const
export interface Look {
  material: (typeof materials)[number]
  /** Time of day, 0 to 24. It sets the sky, the direction of the light, and day or night. */
  hour: number
  /** Turns every color of the sky, 0 to 360. */
  hue: number
  /** How thick the material is, 0 to 1: blur and refraction for glass, relief for soft. */
  depth: number
  /** 0 to 1. */
  round: number
  /** How much things move, 0 to 1. */
  energy: number
}
export const defaultLook: Look = { material: 'glass', hour: 10, hue: 0, depth: 0.6, round: 0.65, energy: 0.6 }
export const LOOK_KEY = 'look'
export const isNight = (hour: number) => hour < 6 || hour >= 19.5

export const presets: { id: 'day' | 'dawn' | 'dusk' | 'night' | 'clay' | 'paper', look: Look }[] = [
  { id: 'day', look: defaultLook },
  { id: 'dawn', look: { material: 'glass', hour: 6.6, hue: 0, depth: 0.85, round: 1, energy: 0.4 } },
  { id: 'dusk', look: { material: 'glass', hour: 19.6, hue: 0, depth: 0.8, round: 0.8, energy: 0.8 } },
  { id: 'night', look: { material: 'glass', hour: 23, hue: 0, depth: 0.5, round: 0.5, energy: 0.5 } },
  { id: 'clay', look: { material: 'soft', hour: 9, hue: 0, depth: 0.7, round: 0.8, energy: 0.6 } },
  { id: 'paper', look: { material: 'matte', hour: 12, hue: 0, depth: 0.2, round: 0.1, energy: 0 } },
]

/**
 * Writes a look on the page as CSS variables.
 * Its source also runs in the head before the first paint, so it uses nothing from outside.
 */
export function applyLook(look: Look, root: HTMLElement) {
  // Per hour: base, then three lights. Lightness, chroma, hue.
  const day = [
    [6, [0.93, 0.03, 40], [0.82, 0.12, 45], [0.8, 0.1, 350], [0.82, 0.08, 265]],
    [10, [0.955, 0.013, 245], [0.83, 0.095, 240], [0.88, 0.08, 62], [0.86, 0.07, 205]],
    [15, [0.955, 0.016, 90], [0.85, 0.09, 225], [0.88, 0.1, 75], [0.87, 0.06, 180]],
    [19.5, [0.91, 0.04, 40], [0.78, 0.14, 40], [0.74, 0.13, 5], [0.74, 0.1, 290]],
  ]
  const night = [
    [19.5, [0.27, 0.06, 305], [0.52, 0.17, 25], [0.44, 0.16, 330], [0.42, 0.13, 275]],
    [22, [0.2, 0.04, 275], [0.42, 0.15, 270], [0.36, 0.11, 235], [0.36, 0.13, 320]],
    [27, [0.19, 0.035, 260], [0.38, 0.12, 250], [0.34, 0.09, 200], [0.32, 0.1, 290]],
    [30, [0.25, 0.05, 300], [0.48, 0.14, 350], [0.42, 0.12, 30], [0.38, 0.1, 270]],
  ]
  const dark = look.hour < 6 || look.hour >= 19.5
  const hour = look.hour < 6 ? look.hour + 24 : look.hour
  const keys: any[] = dark ? night : day
  const at = Math.max(0, keys.findIndex((key, i) => i < keys.length - 1 && hour <= keys[i + 1][0]))
  const [from, to] = [keys[at], keys[at + 1]]
  const mix = Math.min(1, Math.max(0, (hour - from[0]) / (to[0] - from[0])))
  const color = (i: number) => {
    const [a, b] = [from[i], to[i]]
    const turn = ((b[2] - a[2] + 540) % 360) - 180
    return `oklch(${(a[0] + (b[0] - a[0]) * mix).toFixed(3)} ${(a[1] + (b[1] - a[1]) * mix).toFixed(3)} ${((a[2] + turn * mix + look.hue + 360) % 360).toFixed(1)})`
  }
  // The sun crosses from left to right during the day, the moon does the same at night.
  const across = Math.PI * (dark ? (hour - 19.5) / 10.5 : (hour - 6) / 13.5)
  const set = (name: string, value: string | number) => root.style.setProperty(name, String(value))
  set('--ground', color(1)); set('--sky-a', color(2)); set('--sky-b', color(3)); set('--sky-c', color(4))
  set('--sx', (-Math.cos(across)).toFixed(3)); set('--sy', (-0.35 - 0.65 * Math.sin(across)).toFixed(3))
  set('--sun', `${(Math.atan2(-Math.cos(across), 0.35 + 0.65 * Math.sin(across)) * 180 / Math.PI + 180).toFixed(1)}deg`)
  set('--depth', look.depth); set('--round', look.round); set('--energy', look.energy)
  root.dataset.material = look.material
  root.dataset.still = String(look.energy === 0)
  root.classList.toggle('dark', dark); root.classList.toggle('light', !dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
}

/** Runs before the first paint. */
export const lookScript = `(()=>{let l=${JSON.stringify(defaultLook).replaceAll('<', '\\u003c')};try{l={...l,...JSON.parse(localStorage.getItem('${LOOK_KEY}')||'{}')}}catch{}try{(${applyLook.toString()})(l,document.documentElement)}catch{}})()`

/** Keeps the valid parts of a look that comes from storage or from an agent. */
export function cleanLook(value: unknown): Partial<Look> {
  const input = (value ?? {}) as Record<string, unknown>
  const number = (key: string, max: number) => { const n = Number(input[key]); return input[key] !== undefined && input[key] !== '' && Number.isFinite(n) ? { [key]: Math.min(max, Math.max(0, n)) } : {} }
  return {
    ...(materials.includes(input.material as Look['material']) && { material: input.material as Look['material'] }),
    ...number('hour', 24), ...number('hue', 360), ...number('depth', 1), ...number('round', 1), ...number('energy', 1),
  }
}

/** A CSS color variable as rrggbb, for libraries that only read that. */
export function cssHex(name: string) {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!
  pen.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); pen.fillRect(0, 0, 1, 1)
  return [...pen.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((part) => part.toString(16).padStart(2, '0')).join('')
}
