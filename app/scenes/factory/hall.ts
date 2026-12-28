// The hall and the line that runs through it: walls, windows, lamps, the belt and the crates.
import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  CylinderGeometry,
  MeshStandardMaterial,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  type Scene,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GAP, HALL, inRow, LINE, type Spot } from './layout'
import type { Materials } from './materials'
import { add, addCrate, addMany } from './mesh'

/** Two tall panes between two columns, with their bars. */
function addWindows(scene: Scene, { pane, wall }: Materials) {
  const columns = inRow(33, GAP / 3).filter((_, i) => i % 3 !== 1)
  addMany(scene, new RoundedBoxGeometry(1.55, 2.9, 0.1, 3, 0.12), pane, {
    spots: columns.map((x) => [x, 3.1, -4.72]),
  }).castShadow = false
  addMany(scene, new BoxGeometry(0.07, 2.9, 0.06), wall, { spots: columns.map((x) => [x, 3.1, -4.66]) })
  addMany(scene, new BoxGeometry(1.55, 0.07, 0.06), wall, {
    spots: columns.flatMap((x): Spot[] => [
      [x, 2.6, -4.66],
      [x, 3.6, -4.66],
    ]),
  })
}

/** One lamp between two stations. */
function addLamps(scene: Scene, { ink, bulb }: Materials) {
  const lamps = inRow(10, GAP).map((x): Spot => [x, 4.75, -1.9])
  addMany(scene, new CylinderGeometry(0.025, 0.025, 3, 6), ink, { spots: lamps.map(([x, y, z]) => [x, y + 1.7, z]) })
  addMany(scene, new ConeGeometry(0.62, 0.5, 32, 1, true), ink, { spots: lamps })
  addMany(scene, new SphereGeometry(0.2, 20, 14), bulb, {
    spots: lamps.map(([x, y, z]) => [x, y - 0.12, z]),
  }).castShadow = false
}

/** A picture drawn once, that repeats along the line. */
function drawnTexture(width: number, height: number, paint: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  return texture
}

function paintStripes(pen: CanvasRenderingContext2D) {
  pen.fillStyle = '#ffc23b'
  pen.fillRect(0, 0, 32, 32)
  pen.fillStyle = '#26314d'
  for (const at of [-32, 0, 32]) {
    pen.beginPath()
    pen.moveTo(at, 32)
    pen.lineTo(at + 16, 32)
    pen.lineTo(at + 48, 0)
    pen.lineTo(at + 32, 0)
    pen.fill()
  }
}

/** Yellow and dark stripes keep people away from the line. */
function addTapes(scene: Scene) {
  const stripes = drawnTexture(32, 32, paintStripes)
  stripes.repeat.set(LINE / 0.3, 1)
  stripes.colorSpace = SRGBColorSpace
  const tape = new MeshStandardMaterial({ map: stripes, roughness: 0.8 })
  for (const z of [-1.62, 1.62]) add(scene, new BoxGeometry(LINE, 0.02, 0.26), tape, [0, -0.34, z])
}

function paintTread(pen: CanvasRenderingContext2D) {
  pen.fillStyle = '#33415f'
  pen.fillRect(0, 0, 64, 8)
  pen.fillStyle = '#4d5f85'
  pen.fillRect(0, 0, 8, 8)
}

/** The belt, its rails, its rollers, and a drum at each end. */
function addBelt(scene: Scene, { ink, signal }: Materials) {
  const tread = drawnTexture(64, 8, paintTread)
  tread.wrapT = RepeatWrapping
  tread.repeat.set(LINE / 1.4, 1)
  const rubber = new MeshStandardMaterial({ map: tread, roughness: 0.8 })
  add(scene, new RoundedBoxGeometry(LINE, 0.4, 2.3, 3, 0.15), rubber)
  for (const z of [-1.28, 1.28]) add(scene, new RoundedBoxGeometry(LINE, 0.5, 0.16, 2, 0.07), ink, [0, 0.05, z])
  addMany(scene, new CylinderGeometry(0.13, 0.13, 0.06, 18), signal, {
    spots: inRow(76, LINE / 77).map((x) => [x, 0.05, 1.38]),
    turn: Math.PI / 2,
  })
  const drums = [-1, 1].map((side) => {
    const drum = add(scene, new CylinderGeometry(0.34, 0.34, 2.3, 32), ink, [(side * LINE) / 2, 0, 0])
    drum.rotation.x = Math.PI / 2
    return drum
  })
  return { tread, drums }
}

function addPallets(scene: Scene, materials: Materials) {
  for (const x of [-2.5, 0.5, 3.5].map((place) => place * GAP)) {
    add(scene, new BoxGeometry(2, 0.14, 1), materials.wood, [x, -0.26, -3.9])
    addCrate(scene, materials, [x - 0.45, -0.19, -3.9])
    addCrate(scene, materials, [x + 0.4, -0.19, -3.9])
    addCrate(scene, materials, [x - 0.05, 0.53, -3.9])
  }
}

export function buildHall(scene: Scene, materials: Materials) {
  const { white, wall, ink } = materials
  add(scene, new RoundedBoxGeometry(HALL, 0.8, 9.6, 5, 0.4), white, [0, -0.75, -0.4]).castShadow = false
  add(scene, new BoxGeometry(HALL, 8, 0.3), wall, [0, 3.6, -4.9])
  addWindows(scene, materials)
  addMany(scene, new RoundedBoxGeometry(0.34, 8, 0.4, 2, 0.06), ink, {
    spots: inRow(12, GAP).map((x) => [x, 3.6, -4.55]),
  })
  add(scene, new RoundedBoxGeometry(HALL, 0.28, 0.4, 2, 0.06), ink, [0, 5.6, -4.4])
  addLamps(scene, materials)
  addTapes(scene)
  const { tread, drums } = addBelt(scene, materials)
  addPallets(scene, materials)
  return {
    /** The belt goes forward by `way`, and its drums turn. */
    roll(way: number) {
      tread.offset.x -= way * 1.6
      for (const drum of drums) drum.rotation.y += way * 6
    },
  }
}
