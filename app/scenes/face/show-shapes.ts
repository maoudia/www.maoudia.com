// The four shapes of the Fusion show, point by point: the edges of the page, the face, a network, then both at once.
import { BufferGeometry, Float32BufferAttribute, type Points } from 'three'

const COUNT = 9000
/** The size of the face, and how much lower it stands. */
const SIZE = 1.36
const LOW = -0.02
/** The share of the points that are the face again at the end. The shader reads the same number. */
const FACE_AGAIN = 0.75

type Spot = [x: number, y: number, z: number]

/** A place at random on the edges of a block. */
function onEdge({ width, height }: DOMRect): [x: number, y: number] {
  const along = Math.random() * 2 * (width + height)
  if (along < width) return [along, 0]
  if (along < width + height) return [width, along - width]
  if (along < 2 * width + height) return [along - width - height, height]
  return [0, along - 2 * width - height]
}
/** Point `i` of a ball with a few waves. */
function inNet(i: number): Spot {
  const y = 1 - ((i + 0.5) / COUNT) * 2
  const radius = Math.sqrt(1 - y * y)
  const turn = i * 2.39996
  const wave = 0.66 + 0.05 * Math.sin(turn * 5) * Math.cos(y * 9)
  return [Math.cos(turn) * radius * wave, y * wave, Math.sin(turn) * radius * wave]
}
/** A place at random in the ring that holds the photo. */
function inRing(): Spot {
  const turn = Math.random() * Math.PI * 2
  const thick = (Math.random() - 0.5) * 0.09
  return [Math.cos(turn) * (0.86 + thick), Math.sin(turn) * (0.86 + thick), (Math.random() - 0.5) * 0.09]
}

/** `unit` is the size of one pixel of the page in the scene. */
export function createShapes(twin: Points, spots: DOMRect[], unit: number) {
  const face = twin.geometry.getAttribute('position')
  const bright = twin.geometry.getAttribute('light')
  const page: number[] = []
  const head: number[] = []
  const net: number[] = []
  const both: number[] = []
  const light: number[] = []
  const dice: number[] = []
  for (let i = 0; i < COUNT; i++) {
    const spot = spots[i % Math.max(1, spots.length)] ?? new DOMRect(0, 0, innerWidth, innerHeight)
    const [x, y] = onEdge(spot)
    page.push((spot.x + x - innerWidth / 2) * unit, (innerHeight / 2 - spot.y - y) * unit, 0)
    const at = Math.floor((i / COUNT) * face.count)
    const seat: Spot = [face.getX(at) * SIZE, face.getY(at) * SIZE + LOW, face.getZ(at) * SIZE]
    const luck = Math.random()
    head.push(...seat)
    light.push(bright.getX(at))
    dice.push(luck)
    net.push(...inNet(i))
    // The end: most points are the face again, then the photo takes their place. The others hold it in one ring.
    both.push(...(luck < FACE_AGAIN ? seat.map((value) => value * 0.82) : inRing()))
  }
  const cloud = new BufferGeometry()
  for (const [name, list, size] of [
    ['position', page, 3],
    ['head', head, 3],
    ['net', net, 3],
    ['both', both, 3],
    ['light', light, 1],
    ['dice', dice, 1],
  ] as const)
    cloud.setAttribute(name, new Float32BufferAttribute(list, size))
  return cloud
}
