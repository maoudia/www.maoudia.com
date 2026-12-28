// The digital twin of the person, from the photo and a depth map computed once from it: a relief drawn with the blue points of an agent.
// The person is the photo itself, in HTML. Drawn in relief, the face looked distorted.
import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial } from 'three'
import { TWIN_FRAGMENT, TWIN_VERTEX } from './face/twin-shader'

const WIDTH = 986
const HEIGHT = 1120
/** What the frame shows, in pixels of the photo: head and shoulders, like the profile pictures. The middle of the nose is in the middle. */
const FRAME = { x: 425, y: 375, height: 820 }
const ROWS = 150
const COLUMNS = 132
/** Under this opacity, a pixel is the background of the photo. */
const SOLID = 150

interface Pictures {
  width: number
  height: number
  depth: Uint8ClampedArray
  color: Uint8ClampedArray
}
async function loadPictures(): Promise<Pictures> {
  const image = new Image()
  const photo = new Image()
  image.src = '/images/moncef-depth.webp'
  photo.src = '/images/moncef.webp'
  await Promise.all([photo.decode(), image.decode()])
  const { width, height } = image
  const read = (source: CanvasImageSource) => {
    const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!
    pen.drawImage(source, 0, 0, width, height)
    return pen.getImageData(0, 0, width, height).data
  }
  return { width, height, depth: read(image), color: read(photo) }
}

/** Reads the pictures in staggered rows of points, and leaves the background out. */
function cloudOf({ width, height, depth, color }: Pictures) {
  const at: number[] = []
  const light: number[] = []
  const dice: number[] = []
  const pixel = (u: number, v: number) => (Math.round(v * (height - 1)) * width + Math.round(u * (width - 1))) * 4
  const lift = (u: number, v: number) => (depth[pixel(u, v)]! / 255 - 0.55) * 0.34
  for (let row = 0; row < ROWS; row++)
    for (let column = 0; column < COLUMNS; column++) {
      const u = (column + (row % 2) / 2) / COLUMNS
      const v = row / ROWS
      const one = pixel(Math.min(1, u), v)
      if (color[one + 3]! < SOLID) continue
      at.push((u * WIDTH - FRAME.x) / FRAME.height, (FRAME.y - v * HEIGHT) / FRAME.height, lift(u, v))
      dice.push(Math.random())
      light.push(Math.min(1, (color[one]! * 0.4 + color[one + 1]! * 0.4 + color[one + 2]! * 0.2) / 200))
    }
  const cloud = new BufferGeometry()
  cloud.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  cloud.setAttribute('light', new BufferAttribute(new Float32Array(light), 1))
  cloud.setAttribute('dice', new BufferAttribute(new Float32Array(dice), 1))
  return cloud
}

/** One unit is the height of the frame, and its centre is at 0. */
export async function loadTwin() {
  const cloud = cloudOf(await loadPictures())
  const look = {
    time: { value: 0 },
    merge: { value: 0 },
    seam: { value: 0 },
    free: { value: 1 },
    shown: { value: 0 },
    size: { value: 1 },
    deep: { value: new Color('#1e40af') },
    bright: { value: new Color('#ffffff') },
  }
  const dots = new ShaderMaterial({
    uniforms: look,
    transparent: true,
    depthWrite: false,
    vertexShader: TWIN_VERTEX,
    fragmentShader: TWIN_FRAGMENT,
  })
  const twin = new Points(cloud, dots)
  twin.renderOrder = 1
  return {
    twin,
    look,
    dispose() {
      cloud.dispose()
      dots.dispose()
    },
  }
}
