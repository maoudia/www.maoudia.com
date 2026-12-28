import { BoxGeometry, CatmullRomCurve3, Color, InstancedMesh, Matrix4, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

type Random = () => number
/** The same places at each drawing. */
const dice = (seed: number): Random => {
  let last = seed
  return () => {
    last = (last * 16807) % 2147483647
    return last / 2147483647
  }
}

const DAY = ['#e9eff9', '#d5e0f3', '#b9cbec', BLUE, '#0b1a45']
const NIGHT = ['#1d2b57', '#263a76', '#16224a', BLUE, '#101a3c']
/** Below which draw each colour stops: most walls are light, a few are blue or dark. */
const SHARES = [0.4, 0.6, 0.8, 0.93]
const STREET_Z = [-1.7, -0.85, 0, 0.85, 1.7]
const STREET_X = [-3.4, -2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55, 3.4]

/** Every place of the grid that is not a street. */
function plots() {
  const places: { column: number; row: number }[] = []
  for (let column = -24; column < 24; column++)
    for (let row = -14; row < 14; row++) if (column % 5 !== 0 && row % 5 !== 0) places.push({ column, row })
  return places
}

/** 1400 towers in two draws: the walls, and the roofs. The order of the draws of `random` decides the city. */
function buildTowers({ art, keep, night, skin }: Kit, random: Random) {
  const body = night ? NIGHT : DAY
  const walls = new InstancedMesh(keep(new RoundedBoxGeometry(1, 1, 1, 3, 0.09)), skin('#ffffff'), 1400)
  const roofs = new InstancedMesh(keep(new RoundedBoxGeometry(1, 1, 1, 3, 0.18)), skin('#ffffff'), 1400)
  const at = new Matrix4()
  const places = plots()
  for (const [i, { column, row }] of places.entries()) {
    // Low houses in the middle, where Symbiose stands.
    const high = Math.hypot(column + 1, row) < 2.2 ? 0.08 : 0.08 + random() ** 2.4 * 0.62
    const pick = random()
    const x = column * 0.17
    const z = row * 0.17
    const wide = 0.115 + random() * 0.03
    at.makeScale(wide, high, wide).setPosition(x, high / 2, z)
    walls.setMatrixAt(i, at)
    walls.setColorAt(i, new Color(body[SHARES.filter((share) => pick >= share).length]))
    at.makeScale(wide * 0.62, 0.05, wide * 0.62).setPosition(x, high + 0.025, z)
    roofs.setMatrixAt(i, at)
    roofs.setColorAt(i, new Color(random() < 0.36 ? ORANGE : body[random() < 0.5 ? 1 : 2]))
  }
  walls.count = roofs.count = places.length
  for (const mesh of [walls, roofs]) {
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    art.add(mesh)
  }
}

const roadOf = (from: Vector3, to: Vector3) => new TubeGeometry(new CatmullRomCurve3([from, to]), 2, 0.014, 8)
/** The streets carry what goes between the systems. */
function buildStreets({ ball, put, skin }: Kit, random: Random) {
  for (const [i, z] of STREET_Z.entries()) {
    const color = i % 2 ? ORANGE : BLUE
    put(roadOf(new Vector3(-4.2, 0.02, z), new Vector3(4.2, 0.02, z)), skin(color)).castShadow = false
    for (let k = 0; k < 5; k++) ball(0.034, color, [-2 + k * 0.9 + random() * 0.4, 0.05, z])
  }
  for (const [i, x] of STREET_X.entries())
    put(roadOf(new Vector3(x, 0.02, -2.5), new Vector3(x, 0.02, 2.5)), skin(i % 2 ? BLUE : ORANGE)).castShadow = false
}

/** A city seen from above, with Symbiose over it. */
export function buildCity(kit: Kit) {
  const { art, night, put, skin, symbiose } = kit
  const random = dice(11)
  buildTowers(kit, random)
  buildStreets(kit, random)
  put(new BoxGeometry(12, 0.02, 12), skin(night ? '#0d1735' : '#cfdcf1'), [0, -0.012, 0]).castShadow = false
  symbiose(0.72, [-0.05, 0.5, 0.15]).rotation.set(-0.62, 0, 0, 'YXZ')
  art.rotation.set(0.66, 0, 0)
  art.position.y = -0.2
  art.scale.setScalar(1.1)
}
