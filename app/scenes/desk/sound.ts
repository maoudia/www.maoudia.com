// What makes sound: the glass speakers, and the two headphones on their stand.
import {
  CapsuleGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type Group,
  type Material,
} from 'three'
import { add, box, QUARTER, type Materials, type Place } from './parts'

/** A clear part is drawn after what is inside it. */
const INSIDE_OUT = 2
/** Half of the outline of the bass speaker, from the top to the foot. */
const DOME: [number, number][] = [
  [0, 1.05],
  [0.2, 1.03],
  [0.42, 0.9],
  [0.55, 0.66],
  [0.6, 0.36],
  [0.56, 0.1],
  [0.5, 0],
]

function addTube(speakers: Group, { clear, white, steel }: Materials, side: number) {
  const x = side * 2.25
  const z = -1.15
  add(speakers, new CapsuleGeometry(0.19, 1.05, 10, 32), clear, [x, 0.86, z]).renderOrder = INSIDE_OUT
  for (let i = 0; i < 4; i++) {
    const cone = add(speakers, new CylinderGeometry(0.12, 0.09, 0.07, 24), white, [x, 0.44 + i * 0.28, z + 0.04])
    cone.rotation.x = QUARTER
  }
  add(speakers, new TorusGeometry(0.22, 0.035, 12, 32), steel, [x, 0.08, z]).rotation.x = QUARTER
}
function addBass(speakers: Group, { clear, white, blue }: Materials) {
  const [x, z] = [3.3, -1.05]
  const dome = new LatheGeometry(
    DOME.map((point) => new Vector2(...point)),
    48,
  )
  add(speakers, dome, clear, [x, 0, z]).renderOrder = INSIDE_OUT
  for (let i = 0; i < 4; i++) {
    const ring = add(speakers, new TorusGeometry(0.42 - i * 0.05, 0.05, 12, 40), white, [x, 0.1 + i * 0.12, z])
    ring.rotation.x = QUARTER
  }
  add(speakers, new CylinderGeometry(0.2, 0.34, 0.24, 32), blue, [x, 0.6, z])
}
export function buildSpeakers(place: Place, materials: Materials) {
  const speakers = place('speakers', [0, 0, 0])
  for (const side of [-1, 1]) addTube(speakers, materials, side)
  addBass(speakers, materials)
}

function buildCans(cans: Group, colour: Material, accent: Material) {
  add(cans, new TorusGeometry(0.34, 0.045, 14, 40, Math.PI), colour, [0, 1.14, 0]).scale.y = 1.05
  for (const side of [-1, 1]) {
    add(cans, new CylinderGeometry(0.17, 0.17, 0.12, 32), colour, [side * 0.32, 1.04, 0]).rotation.z = QUARTER
    add(cans, new TorusGeometry(0.13, 0.055, 12, 32), accent, [side * 0.25, 1.04, 0]).rotation.y = QUARTER
  }
}
function addMicrophone(cans: Group, accent: Material) {
  add(cans, new CapsuleGeometry(0.022, 0.34, 6, 12), accent, [0.33, 0.84, 0.16]).rotation.x = -0.9
  add(cans, new SphereGeometry(0.05, 16, 12), accent, [0.33, 0.72, 0.31])
}
export function buildHeadphones(place: Place, { black, steel, orange, white, blue }: Materials) {
  const x = 2.75
  const stand = place('stand', [x, 0, 0.1])
  add(stand, new CylinderGeometry(0.4, 0.42, 0.06, 40), black, [0, 0.03, 0])
  add(stand, new CylinderGeometry(0.04, 0.04, 1.4, 16), steel, [0, 0.72, 0])
  add(stand, box(0.95, 0.07, 0.16, 0.03), black, [0, 1.42, 0])
  buildCans(place('headphones', [x - 0.28, 0, 0.1], QUARTER), black, orange)
  const headset = place('headset', [x + 0.28, 0, 0.1], QUARTER)
  buildCans(headset, white, blue)
  addMicrophone(headset, blue)
}
