// What every scene of the studio is built with: shapes in the material of the look, and the pictures of the two.
import {
  Color,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
  type Texture,
} from 'three'
import { moods, type Banner } from '../model'
import type { Tones } from '../canvas/tones'

export type Spot = readonly [x: number, y: number, z: number]
/** What the studio loads once, for all its drawings. */
export interface Supplies {
  /** The light of a room, for what shines. */
  room: Texture
  /** The three tones of the printed look. */
  steps: Texture
  person: Texture
  /** One for each mood, in the order of `moods`. */
  faces: Texture[]
}

/** three.js does not read oklch: the browser does it, on one pixel. */
export function colorOf(color: string) {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!
  pen.fillStyle = color
  pen.fillRect(0, 0, 1, 1)
  const [r, g, b] = pen.getImageData(0, 0, 1, 1).data
  return new Color().setRGB(r! / 255, g! / 255, b! / 255, SRGBColorSpace)
}

/** From the orange of the person to the blue of the agent, through the violet of the loop. */
export function mixOf(share: number) {
  const [from, middle, to] = ['#ff7a1a', '#b06cf0', '#3f87ff'].map((color) => new Color(color)) as [Color, Color, Color]
  const mixed = share < 0.5 ? from.lerp(middle, share * 2) : middle.lerp(to, share * 2 - 1)
  return `#${mixed.getHexString()}`
}

/** The material of a look, in one colour. */
function skinMaker(material: Look['material'], ground: Color, steps: Texture) {
  return (color: ColorRepresentation, extra: object = {}): Material => {
    const own = new Color(color)
    if (material === 'matte') return new MeshToonMaterial({ color: own, gradientMap: steps, ...extra })
    if (material === 'soft')
      return new MeshStandardMaterial({
        color: own.lerp(ground, 0.12),
        roughness: 0.82,
        envMapIntensity: 0.5,
        ...extra,
      })
    return new MeshPhysicalMaterial({
      color: own,
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 0.85,
      ...extra,
    })
  }
}

/** One unit is about the height of the art, its middle is at 0. */
export function createKit(piece: Banner, tones: Tones, supplies: Supplies) {
  const art = new Group()
  const used: (BufferGeometry | Material)[] = []
  const ground = colorOf(tones.ground)
  const makeSkin = skinMaker(piece.look.material, ground, supplies.steps)
  /** Remembers what must be freed after the drawing. */
  const keep = <T extends BufferGeometry | Material>(item: T) => {
    used.push(item)
    return item
  }
  const skin = (color: ColorRepresentation, extra?: object) => keep(makeSkin(color, extra))
  const put = (shape: BufferGeometry, material: Material, at: Spot = [0, 0, 0]) => {
    const mesh = new Mesh(keep(shape), material)
    mesh.position.set(...at)
    mesh.castShadow = mesh.receiveShadow = true
    art.add(mesh)
    return mesh
  }
  const card = (map: Texture, high: number, at: Spot) => {
    const image = map.image as HTMLImageElement
    const material = keep(new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, toneMapped: false }))
    const mesh = put(new PlaneGeometry((high * image.width) / image.height, high), material, at)
    mesh.castShadow = mesh.receiveShadow = false
    mesh.renderOrder = 5
    return mesh
  }
  return {
    art,
    ground,
    /** The printed look has flat colours, without reflections. */
    flat: piece.look.material === 'matte',
    night: tones.night,
    keep,
    skin,
    put,
    ball: (radius: number, color: ColorRepresentation, at: Spot) =>
      put(new SphereGeometry(radius, 48, 32), skin(color), at),
    person: (high: number, at: Spot) => card(supplies.person, high, at),
    symbiose: (high: number, at: Spot) => card(supplies.faces[moods.indexOf(piece.mood)]!, high, at),
    dispose() {
      art.traverse((item) => {
        if (item instanceof InstancedMesh) item.dispose()
      })
      for (const item of used) item.dispose()
    },
  }
}
export type Kit = ReturnType<typeof createKit>
