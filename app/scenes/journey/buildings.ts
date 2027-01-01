// What stands beside the road at each stop.
import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferAttribute,
  type InterleavedBufferAttribute,
  type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { add, type Paints } from './paints'
import type { Stop } from './rules'

const UP = new Vector3(0, 1, 0)

/** What moves by itself, in all the buildings. */
export interface Moving {
  turning: { mesh: Object3D; speed: number }[]
  pulsing: Object3D[]
}
export interface Site extends Moving {
  group: Group
  paints: Paints
  little: ReturnType<typeof littleSymbiose>
}

function buildStart({ group, paints }: Site) {
  add(group, new TorusGeometry(2.6, 0.5, 24, 80), paints.orange, [0, 3.4, 0])
}

/** A mast, its waves, and the homes it feeds. */
function buildFiber({ group, paints, pulsing }: Site) {
  add(group, new CylinderGeometry(0.16, 0.42, 9, 16), paints.stone, [0, 4.5, 0])
  for (let i = 0; i < 3; i++) {
    const paint = i % 2 ? paints.blue : paints.orange
    const wave = add(group, new TorusGeometry(1.1 + i * 0.9, 0.11, 12, 60), paint, [0, 9, 0])
    wave.rotation.x = Math.PI / 2
    pulsing.push(wave)
  }
  for (const [x, z, high] of [
    [-4, 3, 2],
    [3.6, 3.4, 2.6],
    [4.4, -2.6, 1.8],
    [-3.4, -3, 2.4],
  ] as const) {
    add(group, new RoundedBoxGeometry(2, high, 2, 4, 0.25), paints.white, [x, high / 2, z])
    const wire = new CatmullRomCurve3([
      new Vector3(x, high, z),
      new Vector3(x * 0.5, high + 1.2, z * 0.5),
      new Vector3(0, 7, 0),
    ])
    add(group, new TubeGeometry(wire, 24, 0.07, 8), paints.blue)
  }
}

/** The points of a shape, each one once. */
function cornersOf(shape: BufferAttribute | InterleavedBufferAttribute) {
  const corners: Vector3[] = []
  for (let i = 0; i < shape.count; i++) {
    const point = new Vector3().fromBufferAttribute(shape, i)
    if (!corners.some((corner) => corner.distanceTo(point) < 0.1)) corners.push(point)
  }
  return corners
}
function nodePaint(i: number, { orange, glass, blue }: Paints) {
  if (i % 4 === 0) return orange
  return i % 3 === 0 ? glass : blue
}
/** Blocks that all hold each other. */
function buildChain({ group, paints, turning }: Site) {
  const net = new Group()
  net.position.y = 5.4
  group.add(net)
  const corners = cornersOf(new IcosahedronGeometry(3.4, 0).getAttribute('position'))
  const node = new RoundedBoxGeometry(1, 1, 1, 4, 0.22)
  corners.forEach((corner, i) => add(net, node, nodePaint(i, paints), corner.toArray()))
  corners.forEach((from, i) =>
    corners.slice(i + 1).forEach((to) => {
      const far = from.distanceTo(to)
      if (far > 3.8) return
      const link = add(net, new CylinderGeometry(0.07, 0.07, far, 8), paints.stone)
      link.position.copy(from).lerp(to, 0.5)
      link.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize())
    }),
  )
  turning.push({ mesh: net, speed: 0.25 })
}

/** The sign of MAIDAF: a white M on a blue block, and its orange dot. */
function buildOffice({ group, paints, pulsing }: Site) {
  const sign = new Group()
  sign.position.y = 4.9
  group.add(sign)
  pulsing.push(sign)
  add(
    sign,
    new RoundedBoxGeometry(7, 7, 1.2, 6, 0.5),
    new MeshPhysicalMaterial({ color: '#2433ff', roughness: 0.3, clearcoat: 1 }),
  )
  const letter = (
    [
      [-2, -1.6],
      [-2, 1.7],
      [0, -0.2],
      [2, 1.7],
      [2, -1.6],
    ] as const
  ).map(([x, y]) => new Vector3(x, y, 0.7))
  letter.slice(1).forEach((to, i) => {
    const from = letter[i]!
    const bar = add(sign, new CapsuleGeometry(0.42, to.distanceTo(from), 8, 20), paints.white)
    bar.position.lerpVectors(from, to, 0.5)
    bar.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize())
  })
  add(sign, new SphereGeometry(0.62, 32, 20), paints.orange, [0, -1.7, 0.7])
  add(group, new CylinderGeometry(0.3, 0.5, 1.6, 20), paints.ink, [0, 0.7, 0])
}

/** Three shelves of boxes, with a few holes. */
function buildStore({ group, paints }: Site) {
  const boxes = [paints.orange, paints.white, paints.blue, paints.glass]
  for (let level = 0; level < 3; level++) {
    add(group, new RoundedBoxGeometry(8, 0.25, 2.6, 3, 0.1), paints.stone, [0, 0.6 + level * 2.3, 0])
    for (let i = 0; i < 4; i++) {
      if ((i + level) % 5 === 3) continue
      const high = 1 + ((i * 7 + level * 5) % 4) * 0.25
      add(group, new RoundedBoxGeometry(1.4, high, 1.6, 4, 0.16), boxes[(i + level) % 4]!, [
        -2.9 + i * 1.95,
        0.75 + level * 2.3 + high / 2,
        0,
      ])
    }
  }
  for (const x of [-4, 4]) add(group, new CylinderGeometry(0.14, 0.14, 7.4, 12), paints.ink, [x, 3.7, 0])
}

/** A lead in the middle, people and agents around. */
function buildTeam({ group, paints, little }: Site) {
  add(group, new CylinderGeometry(3.6, 3.6, 0.5, 64), paints.white, [0, 1.6, 0])
  const body = new CapsuleGeometry(0.62, 1.1, 8, 24)
  const head = new SphereGeometry(0.52, 24, 16)
  const first = 1 + Math.floor(Math.random() * 9999)
  for (let i = 0; i < 8; i++) {
    const turn = (i / 8) * Math.PI * 2
    const lead = i === 2
    const far = lead ? 4.4 : 4.8
    const high = lead ? 2.4 : 1.9
    const x = Math.cos(turn) * far
    const z = Math.sin(turn) * far
    if (i % 2 === 1) {
      const agent = little.make(0.95)
      agent.position.set(x, high + 0.5, z)
      agent.rotation.y = Math.PI / 2 - turn
      group.add(agent)
      continue
    }
    const skin = new MeshStandardMaterial({ color: personOf(first + i / 2).skin, roughness: 0.7 })
    add(group, body, lead ? paints.orange : paints.stone, [x, high, z])
    add(group, head, skin, [x, high + 1.75, z])
  }
}

/** A wall of notes. */
function buildBoard({ group, paints, pulsing }: Site) {
  const notes = [paints.orange, paints.blue, paints.glass]
  const wall = add(group, new RoundedBoxGeometry(9, 6, 0.4, 4, 0.18), paints.white, [0, 4.6, 0])
  wall.rotation.x = -0.08
  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 3)
    const note = add(group, new RoundedBoxGeometry(1.5, 1.2, 0.14, 3, 0.06), notes[(i * 2 + row) % 3]!, [
      -2.8 + (i % 3) * 2.8,
      6.4 - row * 1.8,
      0.35 + row * 0.1,
    ])
    note.rotation.z = (((i * 37) % 10) - 5) / 60
    if (i % 4 === 0) pulsing.push(note)
  }
  for (const x of [-3, 3]) add(group, new CylinderGeometry(0.14, 0.14, 2.4, 12), paints.ink, [x, 0.8, 0])
}

/** A computer that needs no cloud: the model turns above its own keyboard. */
function buildLocal({ group, paints, turning }: Site) {
  add(group, new RoundedBoxGeometry(8, 0.4, 5, 4, 0.18), paints.stone, [0, 0.7, 1.4])
  for (let i = 0; i < 24; i++)
    add(group, new RoundedBoxGeometry(0.72, 0.14, 0.72, 2, 0.06), i === 9 ? paints.orange : paints.white, [
      -3.15 + (i % 8) * 0.9,
      0.95,
      0.4 + Math.floor(i / 8) * 0.95,
    ])
  const lid = add(group, new RoundedBoxGeometry(8, 5.2, 0.35, 4, 0.18), paints.ink, [0, 3.4, -1.5])
  lid.rotation.x = -0.16
  const glow = add(group, new RoundedBoxGeometry(7.3, 4.5, 0.1, 3, 0.05), paints.blue, [0, 3.45, -1.3])
  glow.rotation.x = -0.16
  const model = new Group()
  model.position.set(0, 3.7, 0.6)
  group.add(model)
  turning.push({ mesh: model, speed: 0.7 })
  const chip = new RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.14)
  const chips = [paints.orange, paints.glass, paints.white]
  for (let i = 0; i < 14; i++) {
    const y = 1 - ((i + 0.5) / 14) * 2
    const r = Math.sqrt(1 - y * y)
    const turn = i * 2.39996
    add(model, chip, chips[i % 3]!, [Math.cos(turn) * r * 1.7, y * 1.7, Math.sin(turn) * r * 1.7])
  }
}

/** A page that composes itself: its blocks float in front of the window, and light up. */
function buildPage({ group, paints, pulsing }: Site) {
  const frame = add(group, new RoundedBoxGeometry(9, 6.4, 0.4, 4, 0.3), paints.white, [0, 4.4, 0])
  frame.rotation.x = -0.08
  add(group, new RoundedBoxGeometry(8.2, 0.5, 0.2, 3, 0.1), paints.ink, [0, 6.9, 0.1])
  const blocks: [width: number, height: number, x: number, y: number, paint: MeshStandardMaterial][] = [
    [7.8, 1.7, 0, 5.4, paints.orange],
    [3.7, 1.6, -2.05, 3.5, paints.blue],
    [3.7, 1.6, 2.05, 3.5, paints.glass],
    [7.8, 0.8, 0, 2, paints.stone],
  ]
  blocks.forEach(([width, height, x, y, paint], i) => {
    const block = add(group, new RoundedBoxGeometry(width, height, 0.3, 3, 0.14), paint, [x, y, 0.7 + (i % 3) * 0.35])
    if (i < 3) pulsing.push(block)
  })
}

/** The gate stands on the road itself: see gate.ts. */
export const buildings: Record<Exclude<Stop['world'], 'gate'>, (site: Site) => void> = {
  start: buildStart,
  fiber: buildFiber,
  chain: buildChain,
  office: buildOffice,
  store: buildStore,
  team: buildTeam,
  board: buildBoard,
  local: buildLocal,
  page: buildPage,
}
