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
import { drawSky } from './canvas/sky'
import { clearOf, type Tones } from './canvas/tones'
import { drawWords } from './canvas/words'
import { moods, type Banner, type Icon, type Size, type Word } from './model'
import type { Supplies } from './stage/kit'
import { buildSet } from './stage/set'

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

function aim(camera: PerspectiveCamera, { x, y, scale }: Spot, w: number, h: number) {
  camera.aspect = w / h
  camera.position.z = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * scale)
  camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h)
  camera.updateProjectionMatrix()
}
/** The city goes away in the light, under the words. */
function drawMist(pen: CanvasRenderingContext2D, { area }: ReturnType<typeof placementOf>, ground: Tones['ground']) {
  const { x, y, w, h, full } = area
  const mist = area.wide
    ? pen.createLinearGradient(x + w * 0.34, 0, x + w * 0.56, 0)
    : pen.createLinearGradient(0, y + h * 0.52, 0, y + h * 0.36)
  mist.addColorStop(0, clearOf(ground))
  mist.addColorStop(1, ground)
  pen.fillStyle = mist
  pen.fillRect(0, 0, full.w, full.h)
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

  function render(piece: Banner, tones: Tones, spot: Spot, { w, h }: { w: number; h: number }) {
    const { scene, dispose } = buildSet(piece, tones, supplies)
    renderer!.setPixelRatio(Math.max(w, h) <= 2048 ? 2 : 1)
    renderer!.setSize(w, h, false)
    aim(camera, spot, w, h)
    renderer!.render(scene, camera)
    return dispose
  }
  /** With `aside`, the words go in that list instead of the picture. */
  function banner(
    target: HTMLCanvasElement,
    piece: Banner,
    size: Size,
    { scale = 1, aside }: { scale?: number; aside?: Word[] } = {},
  ) {
    const w = (target.width = Math.round(size.w * scale))
    const h = (target.height = Math.round(size.h * scale))
    const pen = target.getContext('2d')!
    const tones = drawSky(pen, w, h, piece.look)
    const placement = placementOf(piece, size, w, h)
    const dispose = render(piece, tones, placement.spot, { w, h })
    pen.drawImage(renderer!.domElement, 0, 0, w, h)
    dispose()
    if (placement.bare) return
    if (piece.scene === 'city') drawMist(pen, placement, tones.ground)
    drawWords(pen, piece, tones, { box: placement.box, middle: !placement.area.wide, aside })
  }
  return {
    banner,
    icon: (target: HTMLCanvasElement, piece: Icon, size: Size) => drawIcon(target, piece, size, pictures),
    dispose() {
      for (const texture of [...supplies.faces, supplies.person, steps, room]) texture.dispose()
      maker.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
export type Studio = NonNullable<Awaited<ReturnType<typeof createStudio>>>
