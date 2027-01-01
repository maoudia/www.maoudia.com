// What the studio can draw: the choices, their sizes and their words. No engine here, so a page reads it for free.
export const scenes = [
  'duo',
  'orbit',
  'loop',
  'door',
  'city',
  'shy',
  'steps',
  'cubes',
  'network',
  'wave',
  'screen',
  'rings',
] as const
export const moods = ['calm', 'wink', 'laugh', 'talk', 'think', 'sleep'] as const
export interface Banner {
  scene: (typeof scenes)[number]
  mood: (typeof moods)[number]
  look: Look
  title: string
  line: string
  call: string
}
export interface Icon {
  subject: 'symbiose' | 'portrait' | 'rings'
  ground: 'duo' | 'sky' | 'none'
  shape: 'square' | 'round' | 'circle'
  mood: (typeof moods)[number]
  look: Look
}
/** `pad` leaves room around the subject, `solid` is a full square without transparency, `layer` is the subject alone. */
export interface Size {
  w: number
  h: number
  pad?: number
  solid?: boolean
  layer?: boolean
  /** The ground alone. */
  bare?: boolean
  /** This shape, whatever the choice. */
  as?: Icon['shape']
  safe?: [number, number]
  photo?: [number, number, number]
}
/** A word that was left out of the picture, to be written above it as a vector. */
export interface Word {
  text: string
  x: number
  y: number
  size: number
  weight: number
  fill: string
  spacing: number
  middle: boolean
}
