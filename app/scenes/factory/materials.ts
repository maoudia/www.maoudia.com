// The materials of the factory, and their colours in the look of the site.
import { Color, MeshPhysicalMaterial, MeshStandardMaterial } from 'three'

export function createMaterials() {
  const paint = (color: string) =>
    new MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, envMapIntensity: 0.5 })
  return {
    orange: paint('#ff6a13'),
    blue: paint('#2f7cf6'),
    wall: new MeshStandardMaterial({ roughness: 0.9 }),
    pane: new MeshStandardMaterial({ roughness: 0.3 }),
    bulb: new MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffdf9e' }),
    wood: new MeshStandardMaterial({ color: '#c49a6c', roughness: 0.9 }),
    visor: new MeshStandardMaterial({ color: '#0a1230', roughness: 0.2 }),
    eyes: new MeshStandardMaterial({ color: '#d6efff', emissive: '#9ed6ff' }),
    white: new MeshStandardMaterial({ roughness: 0.6 }),
    ink: new MeshStandardMaterial({ roughness: 0.5 }),
    signal: new MeshStandardMaterial({ color: '#8fa3c7', emissive: '#8fa3c7', emissiveIntensity: 0.5 }),
    glass: new MeshPhysicalMaterial({
      color: '#9cc4ff',
      roughness: 0.08,
      transparent: true,
      opacity: 0.4,
      clearcoat: 1,
    }),
  }
}
export type Materials = ReturnType<typeof createMaterials>

/** The lights of the test arch and of the belt: at rest, green or red. */
export function tintSignal({ signal }: Materials, color: string) {
  signal.color.set(color)
  signal.emissive.set(color)
}

const ROUGHNESS: Record<string, number> = { matte: 0.95, soft: 0.6 }
const SHINY = 0.3

function dressHall({ wall, pane, bulb, white, ink }: Materials, night: boolean) {
  wall.color.copy(cssColor('--ground')).lerp(new Color(night ? '#46557c' : '#b9c6e2'), night ? 0.35 : 0.5)
  pane.color.copy(night ? new Color('#0d1733') : cssColor('--sky-a').lerp(new Color('white'), 0.25))
  pane.emissive.copy(pane.color)
  pane.emissiveIntensity = night ? 0.5 : 0.35
  bulb.emissiveIntensity = night ? 2.4 : 0.5
  white.color.set(night ? '#a9b5d6' : '#dfe5f1')
  ink.color.set(night ? '#46557c' : '#33415f')
}

/** The two colours of the site, in the material a person chose, then the hall by day or by night. */
export function dressMaterials(
  materials: Materials,
  { person, agent }: Record<'person' | 'agent', Color>,
  night: boolean,
) {
  const { orange, blue } = materials
  const finish = document.documentElement.dataset.material ?? ''
  orange.color.copy(person)
  blue.color.copy(agent)
  for (const one of [orange, blue]) {
    one.roughness = ROUGHNESS[finish] ?? SHINY
    one.clearcoat = finish === 'glass' ? 0.8 : 0
  }
  dressHall(materials, night)
}
