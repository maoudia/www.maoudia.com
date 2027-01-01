// The theme a drawing wears: one of the palettes, a colour of the person, or nothing when the light or the tint decides.
import { themes, type Pattern, type Theme } from '../../shared/content/brand.ts'

export interface Dress {
  /** The id of a theme, a colour like `#7c3aed`, or `own`: the light of the site, the colour of MAIDAF, or nothing behind a sign. */
  theme: string
  pattern: Pattern
}
export const isColor = (theme: string) => /^#[\da-f]{6}$/i.test(theme)
const channels = (color: string) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16))
/** How much light a colour gives, from 0 to 1, as the rules of accessibility count it. */
function lightOf(color: string) {
  const [r, g, b] = channels(color).map((value) => {
    const share = value / 255
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function mix(from: string, to: string, share: number) {
  const ends = channels(to)
  const mixed = channels(from).map((value, i) => Math.round(value + (ends[i]! - value) * share))
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}
/** A whole theme from one colour. Its pattern goes away from the words, so they stay easy to read. */
export function themeFrom(color: string): Theme {
  const dark = lightOf(color) < 0.179
  const [ink, back] = dark ? (['#ffffff', '#000000'] as const) : (['#000000', '#ffffff'] as const)
  return {
    id: color,
    name: { en: color, fr: color },
    colors: [color, mix(color, back, 0.22), mix(color, back, 0.4)],
    ink,
    soft: ink,
    accent: ink,
    key: ink,
    keyInk: back,
    dark,
    pattern: 'glow',
  }
}
const known = (dress?: Dress) => themes.find(({ id }) => id === dress?.theme)
export const isThemed = (dress?: Dress): dress is Dress => Boolean(known(dress)) || isColor(dress?.theme ?? '')
export const themeOf = (dress: Dress) => known(dress) ?? themeFrom(dress.theme)
