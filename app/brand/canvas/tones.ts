export const ORANGE = '#ff6900'
export const BLUE = '#2b7fff'
export const INK = '#020618'

/** The colours of a look, without touching the page. */
export function tonesOf(look: Look) {
  const root = document.createElement('div')
  applyLook(look, root)
  const read = (name: string) => root.style.getPropertyValue(name)
  const night = isNight(look.hour)
  return {
    night,
    ground: read('--ground'),
    sky: [read('--sky-a'), read('--sky-b'), read('--sky-c')] as const,
    sx: Number(read('--sx')),
    text: night ? '#ffffff' : INK,
    soft: night ? '#ffffffd0' : '#020618c4',
    key: `oklch(${night ? 0.55 : 0.46} 0.17 ${(262 + look.hue) % 360})`,
  }
}
export type Tones = ReturnType<typeof tonesOf>
/** The same colour, seen through. */
export const clearOf = (color: string) => color.replace(')', ' / 0)')
