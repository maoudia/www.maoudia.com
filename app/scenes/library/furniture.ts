// The case: curved around the reader, a warm light under each plank.
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  type Object3D,
} from 'three'
import { CURVE, DEEP, ROW } from './layouts'
import { face, fillWith, mix, type Stops } from './paint'

const INNER = CURVE - DEEP / 2
const OUTER = CURVE + DEEP / 2

const wallPicture = (stops: Stops) =>
  face(16, 256, (pen) => fillWith(pen, pen.createLinearGradient(0, 0, 0, 256), stops, [16, 256]))

/** A curved plank. `half` is half its angle. */
function board(half: number, inner: number, outer: number, high: number) {
  const shape = new Shape()
  shape.absarc(0, 0, outer, Math.PI / 2 - half, Math.PI / 2 + half, false)
  shape.absarc(0, 0, inner, Math.PI / 2 + half, Math.PI / 2 - half, true)
  return new ExtrudeGeometry(shape, { depth: high, bevelEnabled: false, curveSegments: 40 })
    .rotateX(-Math.PI / 2)
    .translate(0, 0, CURVE)
}
const panelShape = (half: number) =>
  new CylinderGeometry(OUTER + 0.12, OUTER + 0.12, ROW - 0.2, 40, 1, true, Math.PI - half, half * 2)

export function createFurniture(world: Object3D) {
  const night = wallPicture([
    [0, '#ffb35c'],
    [0.28, '#9a5424'],
    [1, '#1d110b'],
  ])
  const morning = wallPicture([
    [0, '#fff6e4'],
    [1, '#d8bd99'],
  ])
  const wood = new MeshStandardMaterial({ color: '#4a2f1f', roughness: 0.55 })
  const wall = new MeshBasicMaterial({ map: night, side: DoubleSide })
  const strip = new MeshBasicMaterial({ color: '#ffd59a' })
  const group = new Group()
  world.add(group)

  const place = (mesh: Mesh, y: number, z = 0) => {
    mesh.position.set(0, y, z)
    group.add(mesh)
  }
  function empty() {
    for (const one of group.children) (one as Mesh).geometry.dispose()
    group.clear()
  }
  function addPosts(rows: number, half: number) {
    for (const sign of [-1, 1]) {
      const post = new Mesh(new BoxGeometry(0.22, rows * ROW + 0.2, DEEP + 0.45), wood)
      const turn = sign * (half + 0.006)
      post.position.set(Math.sin(turn) * CURVE, -0.1, CURVE - Math.cos(turn) * CURVE)
      post.rotation.y = -turn
      group.add(post)
    }
  }
  return {
    group,
    build(rows: number, widest: number) {
      empty()
      const half = (widest / 2 + 0.35) / CURVE
      for (let row = 0; row <= rows; row++) {
        const y = (rows / 2 - row) * ROW
        place(new Mesh(board(half + 0.012, INNER - 0.25, OUTER + 0.2, 0.2), wood), y - 0.2)
        if (row === rows) continue
        place(new Mesh(board(half, INNER - 0.2, INNER - 0.12, 0.05), strip), y - 0.26)
        place(new Mesh(panelShape(half), wall), y - ROW / 2 - 0.1, CURVE)
      }
      addPosts(rows, half)
    },
    dress(day: boolean, ground: string) {
      wood.color.set(mix(day ? '#b98a5c' : '#4a2f1f', ground, 0.25))
      wall.map = day ? morning : night
      wall.needsUpdate = true
      strip.color.set(day ? '#fff0cf' : '#ffd59a')
    },
    /** Only one of the two pictures is in the scene. */
    destroy() {
      night.dispose()
      morning.dispose()
    },
  }
}
