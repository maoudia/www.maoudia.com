// The studio of the brand page: banners and icons drawn in the browser, with the scenes, the light and the materials of the site.
// The sky and the words are drawn flat, the scene in 3D between them. The same code draws a thumbnail and the final file.
import {
  DataTexture,
  NearestFilter,
  NoToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  RedFormat,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { drawIcon } from './canvas/icon'
import { placementOf, type Spot } from './canvas/placement'
import { drawSky, type Backdrop } from './canvas/sky'
import type { Tones } from './canvas/tones'
import { drawWords, planWords } from './canvas/words'
import type { Layer, Sides } from './layers'
import { moods, type Banner, type Icon, type Size } from './model'
import { paintLayers, pose, type Owns, type Sheet } from './sheet'
import type { Supplies } from './stage/kit'
import { createSets } from './stage/set'
import type { Aside } from './svg'

async function loadPicture(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}
async function loadPictures() {
  const [bust, heads] = await Promise.all([
    loadPicture('/images/moncef-bust.webp'),
    Promise.all(moods.map((mood) => loadPicture(`/images/brand/assistant/${mood}.png`))),
    document.fonts.load('720 40px "Mona Sans Variable"'),
    document.fonts.load('560 40px "Mona Sans Variable"'),
  ])
  return { bust, heads }
}
function textureOf(image: HTMLImageElement | HTMLCanvasElement) {
  const texture = new Texture(image)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}
/** The bust stops at the bottom of the photo: round corners there, as on the home page. */
function soften(image: HTMLImageElement) {
  const board = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
  const pen = board.getContext('2d')!
  pen.beginPath()
  pen.roundRect(0, 0, image.width, image.height, [0, 0, image.width * 0.12, image.width * 0.12])
  pen.clip()
  pen.drawImage(image, 0, 0)
  return board
}
function printSteps() {
  const steps = new DataTexture(new Uint8Array([120, 190, 255]), 3, 1, RedFormat)
  steps.minFilter = steps.magFilter = NearestFilter
  steps.needsUpdate = true
  return steps
}
function createRenderer() {
  const canvas = document.createElement('canvas')
  try {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    renderer.toneMapping = NoToneMapping
    return renderer
  } catch {
    return
  }
}

interface Aim extends Spot {
  /** In degrees, around the middle of the scene. */
  turn: number
}
/** Where the person moved the scene. The camera does it, so that it is drawn sharp at any size. */
const aimOf = ({ x, y, scale }: Spot, layer: Layer, { w, h }: Sides): Aim => ({
  x: x + layer.x * w,
  y: y + layer.y * h,
  scale: scale * layer.size,
  turn: layer.turn,
})
function aim(camera: PerspectiveCamera, { x, y, scale, turn }: Aim, { w, h }: Sides) {
  camera.rotation.z = (turn * Math.PI) / 180
  camera.aspect = w / h
  camera.position.z = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * scale)
  camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h)
  camera.updateProjectionMatrix()
}
/** The city goes away in the light, under the words. */
function drawMist(pen: CanvasRenderingContext2D, { x, y, w, h, full, wide }: ReturnType<typeof placementOf>['area']) {
  const mist = wide
    ? pen.createLinearGradient(x + w * 0.34, 0, x + w * 0.56, 0)
    : pen.createLinearGradient(0, y + h * 0.52, 0, y + h * 0.36)
  mist.addColorStop(0, '#0000')
  mist.addColorStop(1, '#000')
  pen.globalCompositeOperation = 'destination-out'
  pen.fillStyle = mist
  pen.fillRect(0, 0, full.w, full.h)
}
export interface Order extends Backdrop {
  sheet: Sheet
  scale?: number
  /** Takes the words instead of the picture, for an SVG. */
  aside?: Aside
  /** Keep the scene for the next drawing: a person moves a photo above it, and it does not change. */
  keep?: boolean
}

interface SceneOrder extends Pick<ReturnType<typeof placementOf>, 'area' | 'bare'>, Pick<Order, 'keep'> {
  at: Aim
}
export async function createStudio() {
  const renderer = createRenderer()
  if (!renderer) return
  const maker = new PMREMGenerator(renderer)
  const room = maker.fromScene(new RoomEnvironment(), 0.03).texture
  const steps = printSteps()
  const pictures = await loadPictures()
  const supplies: Supplies = {
    room,
    steps,
    person: textureOf(soften(pictures.bust)),
    faces: pictures.heads.map(textureOf),
  }
  const camera = new PerspectiveCamera(24, 1, 0.1, 60)

  const sets = createSets(supplies)
  let last: { name: string; board: HTMLCanvasElement } | undefined
  /** The scene alone, without its sky. */
  function sceneOf(piece: Banner, tones: Tones, { at, area, bare, keep }: SceneOrder) {
    const { scene, mood, look } = piece
    const name = JSON.stringify([scene, mood, look, tones, at, area, bare])
    if (last?.name === name) return last.board
    const { w, h } = area.full
    const set = sets.take(piece, tones, keep)
    const ratio = Math.max(w, h) <= 2048 ? 2 : 1
    const { domElement } = renderer!
    // To give the same size again would make the canvas again.
    if (domElement.width !== w * ratio || domElement.height !== h * ratio) {
      renderer!.setPixelRatio(ratio)
      renderer!.setSize(w, h, false)
    }
    // The camera moves, not the light: the shadows of a scene that stays are still right.
    renderer!.shadowMap.autoUpdate = set.fresh
    aim(camera, at, area.full)
    renderer!.render(set.scene, camera)
    const board = Object.assign(document.createElement('canvas'), { width: w, height: h })
    const pen = board.getContext('2d')!
    pen.drawImage(renderer!.domElement, 0, 0, w, h)
    set.done()
    if (scene === 'city' && !bare) drawMist(pen, area)
    if (keep) last = { name, board }
    return board
  }
  function banner(target: HTMLCanvasElement, piece: Banner, size: Size, order: Order) {
    const { sheet, scale = 1, aside, keep } = order
    const w = (target.width = Math.round(size.w * scale))
    const h = (target.height = Math.round(size.h * scale))
    const pen = target.getContext('2d')!
    const full = { w, h }
    const tones = drawSky(pen, full, piece.look, order)
    const { spot, part, bare, box, area } = placementOf(piece, size, w, h)
    const plan = bare ? undefined : planWords(pen, piece, { box, middle: !area.wide })
    const owns: Owns = {
      art: {
        ...part,
        paint: (layer) =>
          pen.drawImage(sceneOf(piece, tones, { at: aimOf(spot, layer, full), area, bare, keep }), 0, 0),
      },
      ...(plan && {
        words: {
          ...plan.part,
          paint(layer) {
            if (aside) Object.assign(aside, { part: plan.part, layer })
            pose(pen, layer, plan.part, full)
            drawWords(pen, piece, tones, { plan, aside: aside?.words })
          },
        },
      }),
    }
    return paintLayers({ pen, full, sheet }, owns)
  }
  return {
    banner,
    icon: (target: HTMLCanvasElement, piece: Icon, size: Size, { sheet, ground }: Order) =>
      drawIcon(target, piece, size, { pictures, sheet, ground }),
    dispose() {
      sets.dispose()
      for (const texture of [...supplies.faces, supplies.person, steps, room]) texture.dispose()
      maker.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
export type Studio = NonNullable<Awaited<ReturnType<typeof createStudio>>>
