// The theme a drawing wears: one of the palettes, or nothing when the light or the tint decides.
import { themes, type Pattern } from '../../shared/content/brand.ts'

export interface Dress {
  /** `own`: the light of the site, or the colour of MAIDAF. */
  theme: string
  pattern: Pattern
}
export const isThemed = (dress?: Dress): dress is Dress => themes.some(({ id }) => id === dress?.theme)
export const themeOf = (dress: Dress) => themes.find(({ id }) => id === dress.theme)!
