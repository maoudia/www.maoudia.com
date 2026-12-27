// The journey: a ball rolls along a career. It collects what each role taught, meets agents, and opens the last gate itself.
import {
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  type Sprite,
  type SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export interface Stop {
  id: string
  title: string
  years: string
  world: 'start' | 'fiber' | 'chain' | 'office' | 'store' | 'team' | 'board' | 'local' | 'gate'
  gems: string[]
}
export interface JourneyState {
  stop: number
  collected: string[]
  helpers: boolean
  atGate: boolean
  dusk: boolean
  done: boolean
  progress: number
}
export interface JourneyControls {
  x: number
  y: number
  jump: boolean
}

const GAP = 52
const HALF = 3.6
const RADIUS = 0.85
/** Where the agents join: from there they collect too. */
const HELPERS_AT = 'board'

export function createJourney(
  canvas: HTMLCanvasElement,
  stops: Stop[],
  sentence: string[],
  report: (state: JourneyState) => void,
  still: () => boolean,
) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(48, 1, 0.1, 420)
  const orange = new Color('#ff6a13')
  const blue = new Color('#2f7cf6')

  // The road.
  const count = stops.length
  const bends = [0, 9, -11, 10, -9, 8, -8, 0]
  const points = [new Vector3(0, 0, 22)]
  for (let i = 0; i < count; i++)
    points.push(
      new Vector3(bends[i % bends.length], [0, 2.4, 0.5, 3.2, 1, 2.6][i % 6], -i * GAP),
      new Vector3(
        (bends[i % bends.length]! + bends[(i + 1) % bends.length]!) / 2 + (i % 2 ? 7 : -7),
        1 + (i % 3) * 1.4,
        -(i + 0.5) * GAP,
      ),
    )
  points.pop()
  points.push(new Vector3(0, 1, -(count - 1) * GAP - 26))
  const curve = new CatmullRomCurve3(points, false, 'centripetal')
  const LENGTH = curve.getLength()
  curve.arcLengthDivisions = 1200
  curve.updateArcLengths()
  const frame = (s: number) => {
    const u = Math.min(1, Math.max(0, s / LENGTH))
    const at = curve.getPointAt(u)
    const ahead = curve.getTangentAt(u)
    const side = new Vector3(-ahead.z, 0, ahead.x).normalize()
    return { at, ahead, side }
  }
  const nearest = (z: number) => {
    let best = 0
    let gap = Infinity
    for (let s = 0; s <= LENGTH; s += 0.5) {
      const d = Math.abs(curve.getPointAt(s / LENGTH).z - z)
      if (d < gap) {
        gap = d
        best = s
      }
    }
    return best
  }
  const at = stops.map((_, i) => nearest(-i * GAP))

  const white = new MeshStandardMaterial({ roughness: 0.55, side: DoubleSide })
  const stone = new MeshStandardMaterial({ roughness: 0.6 })
  const ink = new MeshStandardMaterial({ roughness: 0.5 })
  const orangeMat = new MeshPhysicalMaterial({ color: orange, roughness: 0.3, clearcoat: 1 })
  const blueMat = new MeshPhysicalMaterial({ color: blue, roughness: 0.25, clearcoat: 1 })
  const little = littleSymbiose()
  const glassMat = new MeshPhysicalMaterial({
    color: '#cfe2ff',
    roughness: 0.08,
    transparent: true,
    opacity: 0.55,
    metalness: 0.1,
    clearcoat: 1,
  })
  const add = (parent: Object3D, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const steps = Math.round(LENGTH)
  const vertices: number[] = []
  const faces: number[] = []
  for (let i = 0; i <= steps; i++) {
    const { at: p, side } = frame((i / steps) * LENGTH)
    for (const [w, h] of [
      [-HALF, 0],
      [HALF, 0],
      [HALF, -0.7],
      [-HALF, -0.7],
    ] as const)
      vertices.push(p.x + side.x * w, p.y + h, p.z + side.z * w)
    if (i)
      for (let k = 0; k < 4; k++) {
        const a = (i - 1) * 4 + k
        const b = (i - 1) * 4 + ((k + 1) % 4)
        faces.push(a, b, a + 4, b, b + 4, a + 4)
      }
  }
  const road = new BufferGeometry()
  road.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  road.setIndex(faces)
  const flat = road.toNonIndexed()
  flat.computeVertexNormals()
  road.dispose()
  add(scene, flat, white).castShadow = false
  for (const [w, material] of [
    [-HALF, orangeMat],
    [HALF, blueMat],
  ] as const) {
    const line = Array.from({ length: Math.round(LENGTH / 3) }, (_, i) => {
      const { at: p, side } = frame(i * 3)
      return new Vector3(p.x + side.x * w, p.y + 0.12, p.z + side.z * w)
    })
    add(scene, new TubeGeometry(new CatmullRomCurve3(line), line.length * 3, 0.17, 10), material)
  }

  // The road lights up behind the ball: dashes in the middle, lamps on the sides, and an arch at each stop.
  const dark = new Color('#9fb0cf')
  const lit = { dash: -1, lamp: -1 }
  const glowing = (geometry: BufferGeometry, total: number) => {
    const mesh = new InstancedMesh(
      geometry,
      new MeshStandardMaterial({ roughness: 0.4, emissive: 'white', emissiveIntensity: 0.12 }),
      total,
    )
    for (let i = 0; i < total; i++) mesh.setColorAt(i, dark)
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }
  const DASH = 2.6
  const LAMP = 8
  const spot = new Object3D()
  const dashes = glowing(new RoundedBoxGeometry(0.22, 0.08, 1.35, 2, 0.04), Math.floor(LENGTH / DASH))
  const lamps = glowing(new SphereGeometry(0.3, 20, 14), Math.floor(LENGTH / LAMP) * 2)
  const posts = new InstancedMesh(new CylinderGeometry(0.05, 0.08, 1.7, 8), stone, lamps.count)
  posts.frustumCulled = false
  scene.add(posts)
  for (let i = 0; i < dashes.count; i++) {
    const { at: p, ahead } = frame(i * DASH)
    spot.position.set(p.x, p.y + 0.03, p.z)
    spot.lookAt(
      p
        .clone()
        .add(ahead)
        .setY(p.y + 0.03 + ahead.y),
    )
    spot.updateMatrix()
    dashes.setMatrixAt(i, spot.matrix)
  }
  spot.rotation.set(0, 0, 0)
  for (let i = 0; i < lamps.count; i++) {
    const { at: p, side } = frame(Math.floor(i / 2) * LAMP + 3)
    const x = (i % 2 ? 1 : -1) * (HALF + 0.75)
    spot.position.set(p.x + side.x * x, p.y + 1.75, p.z + side.z * x)
    spot.updateMatrix()
    lamps.setMatrixAt(i, spot.matrix)
    spot.position.y -= 0.95
    spot.updateMatrix()
    posts.setMatrixAt(i, spot.matrix)
  }
  const arches = stops.slice(1, -1).map((_, i) => {
    const { at: p, ahead } = frame(at[i + 1]! - 9)
    const paint = new MeshPhysicalMaterial({
      color: dark,
      roughness: 0.3,
      clearcoat: 1,
      emissive: dark,
      emissiveIntensity: 0.05,
    })
    const arch = new Group()
    arch.position.copy(p)
    arch.lookAt(p.clone().add(ahead))
    add(arch, new TorusGeometry(4.7, 0.16, 16, 90, Math.PI), paint)
    scene.add(arch)
    return { s: at[i + 1]! - 9, paint, on: false, color: i % 2 ? blue : orange }
  })
  function shine(s: number) {
    const dash = Math.floor(s / DASH)
    const lamp = Math.floor((s - 3) / LAMP) * 2 + 1
    for (let i = lit.dash + 1; i <= Math.min(dash, dashes.count - 1); i++) {
      dashes.setColorAt(i, i % 2 ? blue : orange)
      dashes.instanceColor!.needsUpdate = true
      lit.dash = i
    }
    for (let i = lit.lamp + 1; i <= Math.min(lamp, lamps.count - 1); i++) {
      lamps.setColorAt(i, i % 2 ? blue : orange)
      lamps.instanceColor!.needsUpdate = true
      lit.lamp = i
    }
    for (const arch of arches)
      if (!arch.on && s > arch.s) {
        arch.on = true
        arch.paint.color.copy(arch.color)
        arch.paint.emissive.copy(arch.color)
        arch.paint.emissiveIntensity = 0.5
      }
  }

  // What stands beside the road at each stop.
  const turning: { mesh: Object3D; speed: number }[] = []
  const pulsing: Object3D[] = []
  const buildings: Record<Stop['world'], (g: Group) => void> = {
    start: (g) => {
      add(g, new TorusGeometry(2.6, 0.5, 24, 80), orangeMat, 0, 3.4, 0)
    },
    fiber: (g) => {
      add(g, new CylinderGeometry(0.16, 0.42, 9, 16), stone, 0, 4.5, 0)
      for (let i = 0; i < 3; i++) {
        const wave = add(g, new TorusGeometry(1.1 + i * 0.9, 0.11, 12, 60), i % 2 ? blueMat : orangeMat, 0, 9, 0)
        wave.rotation.x = Math.PI / 2
        pulsing.push(wave)
      }
      for (const [x, z, h] of [
        [-4, 3, 2],
        [3.6, 3.4, 2.6],
        [4.4, -2.6, 1.8],
        [-3.4, -3, 2.4],
      ] as const) {
        add(g, new RoundedBoxGeometry(2, h, 2, 4, 0.25), white, x, h / 2, z)
        const wire = new CatmullRomCurve3([
          new Vector3(x, h, z),
          new Vector3(x * 0.5, h + 1.2, z * 0.5),
          new Vector3(0, 7, 0),
        ])
        add(g, new TubeGeometry(wire, 24, 0.07, 8), blueMat)
      }
    },
    chain: (g) => {
      const net = new Group()
      net.position.y = 5.4
      g.add(net)
      const shape = new IcosahedronGeometry(3.4, 0).getAttribute('position')
      const corners: Vector3[] = []
      for (let i = 0; i < shape.count; i++) {
        const p = new Vector3().fromBufferAttribute(shape, i)
        if (!corners.some((c) => c.distanceTo(p) < 0.1)) corners.push(p)
      }
      const node = new RoundedBoxGeometry(1, 1, 1, 4, 0.22)
      corners.forEach((p, i) =>
        add(net, node, i % 4 === 0 ? orangeMat : i % 3 === 0 ? glassMat : blueMat, p.x, p.y, p.z),
      )
      corners.forEach((a, i) =>
        corners.slice(i + 1).forEach((b) => {
          if (a.distanceTo(b) > 3.8) return
          const link = add(net, new CylinderGeometry(0.07, 0.07, a.distanceTo(b), 8), stone)
          link.position.copy(a).lerp(b, 0.5)
          link.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize())
        }),
      )
      turning.push({ mesh: net, speed: 0.25 })
    },
    office: (g) => {
      // The sign of MAIDAF: a white M on a blue block, and its orange dot.
      const sign = new Group()
      sign.position.y = 4.9
      g.add(sign)
      pulsing.push(sign)
      add(
        sign,
        new RoundedBoxGeometry(7, 7, 1.2, 6, 0.5),
        new MeshPhysicalMaterial({ color: '#2433ff', roughness: 0.3, clearcoat: 1 }),
      )
      const spots = [
        [-2, -1.6],
        [-2, 1.7],
        [0, -0.2],
        [2, 1.7],
        [2, -1.6],
      ].map(([a, b]) => new Vector3(a, b, 0.7))
      spots.slice(1).forEach((spot, i) => {
        const from = spots[i]!
        const bar = add(sign, new CapsuleGeometry(0.42, spot.distanceTo(from), 8, 20), white)
        bar.position.lerpVectors(from, spot, 0.5)
        bar.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), spot.clone().sub(from).normalize())
      })
      add(sign, new SphereGeometry(0.62, 32, 20), orangeMat, 0, -1.7, 0.7)
      add(g, new CylinderGeometry(0.3, 0.5, 1.6, 20), ink, 0, 0.7, 0)
    },
    store: (g) => {
      for (let level = 0; level < 3; level++) {
        add(g, new RoundedBoxGeometry(8, 0.25, 2.6, 3, 0.1), stone, 0, 0.6 + level * 2.3, 0)
        for (let i = 0; i < 4; i++)
          if ((i + level) % 5 !== 3) {
            const h = 1 + ((i * 7 + level * 5) % 4) * 0.25
            add(
              g,
              new RoundedBoxGeometry(1.4, h, 1.6, 4, 0.16),
              [orangeMat, white, blueMat, glassMat][(i + level) % 4]!,
              -2.9 + i * 1.95,
              0.75 + level * 2.3 + h / 2,
              0,
            )
          }
      }
      for (const x of [-4, 4]) add(g, new CylinderGeometry(0.14, 0.14, 7.4, 12), ink, x, 3.7, 0)
    },
    team: (g) => {
      // A lead in the middle, people and agents around.
      add(g, new CylinderGeometry(3.6, 3.6, 0.5, 64), white, 0, 1.6, 0)
      const body = new CapsuleGeometry(0.62, 1.1, 8, 24)
      const head = new SphereGeometry(0.52, 24, 16)
      const first = 1 + Math.floor(Math.random() * 9999)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const agent = i % 2 === 1
        const r = i === 2 ? 4.4 : 4.8
        const h = i === 2 ? 2.4 : 1.9
        if (agent) {
          const one = little.make(0.95)
          one.position.set(Math.cos(a) * r, h + 0.5, Math.sin(a) * r)
          one.rotation.y = Math.PI / 2 - a
          g.add(one)
          continue
        }
        add(g, body, i === 2 ? orangeMat : stone, Math.cos(a) * r, h, Math.sin(a) * r)
        add(
          g,
          head,
          new MeshStandardMaterial({ color: personOf(first + i / 2).skin, roughness: 0.7 }),
          Math.cos(a) * r,
          h + 1.75,
          Math.sin(a) * r,
        )
      }
    },
    board: (g) => {
      const wall = add(g, new RoundedBoxGeometry(9, 6, 0.4, 4, 0.18), white, 0, 4.6, 0)
      wall.rotation.x = -0.08
      for (let i = 0; i < 9; i++) {
        const note = add(
          g,
          new RoundedBoxGeometry(1.5, 1.2, 0.14, 3, 0.06),
          [orangeMat, blueMat, glassMat][(i * 2 + Math.floor(i / 3)) % 3]!,
          -2.8 + (i % 3) * 2.8,
          6.4 - Math.floor(i / 3) * 1.8,
          0.35 - Math.floor(i / 3) * -0.1,
        )
        note.rotation.z = (((i * 37) % 10) - 5) / 60
        if (i % 4 === 0) pulsing.push(note)
      }
      for (const x of [-3, 3]) add(g, new CylinderGeometry(0.14, 0.14, 2.4, 12), ink, x, 0.8, 0)
    },
    local: (g) => {
      // A computer that needs no cloud: the model turns above its own keyboard.
      add(g, new RoundedBoxGeometry(8, 0.4, 5, 4, 0.18), stone, 0, 0.7, 1.4)
      for (let i = 0; i < 24; i++)
        add(
          g,
          new RoundedBoxGeometry(0.72, 0.14, 0.72, 2, 0.06),
          i === 9 ? orangeMat : white,
          -3.15 + (i % 8) * 0.9,
          0.95,
          0.4 + Math.floor(i / 8) * 0.95,
        )
      const lid = add(g, new RoundedBoxGeometry(8, 5.2, 0.35, 4, 0.18), ink, 0, 3.4, -1.5)
      lid.rotation.x = -0.16
      const glow = add(g, new RoundedBoxGeometry(7.3, 4.5, 0.1, 3, 0.05), blueMat, 0, 3.45, -1.3)
      glow.rotation.x = -0.16
      const model = new Group()
      model.position.set(0, 3.7, 0.6)
      g.add(model)
      turning.push({ mesh: model, speed: 0.7 })
      const chip = new RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.14)
      for (let i = 0; i < 14; i++) {
        const y = 1 - ((i + 0.5) / 14) * 2
        const r = Math.sqrt(1 - y * y)
        const a = i * 2.39996
        add(model, chip, [orangeMat, glassMat, white][i % 3]!, Math.cos(a) * r * 1.7, y * 1.7, Math.sin(a) * r * 1.7)
      }
    },
    gate: () => {},
  }
  const plate = new CylinderGeometry(7.6, 6.6, 1.2, 72)
  const names: Sprite[] = []
  stops.forEach((stop, i) => {
    const { at: p, side, ahead } = frame(at[i]!)
    const g = new Group()
    const spot = p.clone().addScaledVector(side, stop.world === 'gate' ? 0 : 11.6)
    g.position.set(spot.x, p.y - 0.9, spot.z)
    scene.add(g)
    if (stop.world !== 'gate') {
      add(g, plate, white, 0, -0.6, 0).castShadow = false
      g.lookAt(p.x - ahead.x * 14, p.y - 0.9, p.z - ahead.z * 14)
    }
    buildings[stop.world](g)
    const name = label(stop.years, 2, '#fff', i === 0 ? '#e8540a' : '#17233d')
    name.position.set(spot.x, p.y + (stop.world === 'gate' ? 11 : 12.4), spot.z)
    scene.add(name)
    names.push(name)
  })

  // The last gate: two halves of a ring that only the person can open.
  const last = at[count - 1]!
  const gateFrame = frame(last)
  const gate = new Group()
  gate.position.copy(gateFrame.at)
  gate.lookAt(gateFrame.at.clone().add(gateFrame.ahead))
  scene.add(gate)
  const arch = add(gate, new TorusGeometry(5.4, 0.7, 32, 120), orangeMat, 0, 1.6, 0)
  arch.castShadow = false
  const doors = [-1, 1].map((way) => {
    const door = add(gate, new RoundedBoxGeometry(4.4, 6.4, 0.35, 4, 0.16), glassMat, way * 2.25, 2.7, 0)
    return { door, way }
  })

  // Beyond the gate: a square under the sky. The face of the site waits there, drawn over the scene by JourneyGame.
  const end = frame(LENGTH)
  const square = end.at
    .clone()
    .addScaledVector(end.ahead, 13)
    .setY(end.at.y + 7.5)
  add(
    scene,
    new CylinderGeometry(11, 9.6, 1.4, 96),
    white,
    end.at.x + end.ahead.x * 11,
    end.at.y - 0.75,
    end.at.z + end.ahead.z * 11,
  )

  const finale = createFinale(sentence)
  finale.group.position
    .copy(square)
    .addScaledVector(end.ahead, 12)
    .setY(square.y + 11)
  finale.group.lookAt(end.at.x, finale.group.position.y, end.at.z)
  scene.add(finale.group)

  // Strengths on the road. After the agents join, tasks fill all lanes: too many for one ball.
  interface Orb {
    s: number
    x: number
    name: string
    skill: boolean
    mesh: Group
    taken: number
    from?: Vector3
  }
  const orbs: Orb[] = []
  const gem = new IcosahedronGeometry(0.5, 0)
  const dot = new SphereGeometry(0.42, 20, 14)
  const place = (s: number, x: number, name: string, skill: boolean, material: Material) => {
    const { at: p, side } = frame(s)
    const mesh = new Group()
    mesh.position.copy(p).addScaledVector(side, x)
    mesh.position.y += 1.15
    const body = new Mesh(skill ? gem : dot, material)
    body.castShadow = true
    mesh.add(body)
    if (skill) {
      const tag = label(name, 0.82, '#17233d', 'rgba(255,255,255,.94)')
      tag.position.y = 1.15
      mesh.add(tag)
    }
    scene.add(mesh)
    orbs.push({ s, x, name, skill, mesh, taken: 0 })
  }
  const helpersFrom = stops.findIndex((stop) => stop.world === HELPERS_AT)
  stops.forEach((stop, i) => {
    if (!i || !stop.gems.length) return
    const names = stop.gems.slice(0, 8)
    const room = at[i]! - at[i - 1]!
    names.forEach((name, k) =>
      place(
        at[i - 1]! + room * (0.2 + (0.7 * k) / names.length),
        [-2, 0.2, 2, 0, -2.2, 1.8, -0.4, 2.2][k % 8]!,
        name,
        true,
        k % 2 ? blueMat : orangeMat,
      ),
    )
  })
  if (helpersFrom > 0)
    for (let i = 0; i < 24; i++)
      place(at[helpersFrom]! + 9 + Math.floor(i / 3) * 4.3, ((i % 3) - 1) * 2.5, '', false, glassMat)
  const SKILLS = orbs.filter((orb) => orb.skill).length

  // Blocks of the same family drift around the road.
  const drift = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.2), white, 90)
  const matrix = new Matrix4()
  for (let i = 0; i < 90; i++) {
    const r = (n: number) => {
      const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5
      return v - Math.floor(v)
    }
    const size = 0.8 + r(1) * 3.4
    const away = (r(2) > 0.5 ? 1 : -1) * (26 + r(3) * 50)
    drift.setMatrixAt(
      i,
      matrix.compose(
        new Vector3(away, -16 + r(4) * 34, 20 - r(5) * (count * GAP + 30)),
        new Quaternion().setFromAxisAngle(new Vector3(r(6), r(7), r(8)).normalize(), r(9) * 6),
        new Vector3(size, size, size),
      ),
    )
  }
  scene.add(drift)

  const ball = add(scene, new SphereGeometry(RADIUS, 48, 32), orangeMat)
  const band = add(ball, new TorusGeometry(RADIUS * 0.99, 0.09, 12, 60), white)
  band.castShadow = false
  const helpers = [0, 1, 2].map(() => {
    const mesh = little.make(0.6)
    scene.add(mesh)
    mesh.visible = false
    return { mesh, target: undefined as Orb | undefined }
  })
  const sparks = new InstancedMesh(
    new RoundedBoxGeometry(0.34, 0.34, 0.34, 2, 0.08),
    new MeshStandardMaterial({ roughness: 0.4 }),
    160,
  )
  sparks.instanceMatrix.setUsage(DynamicDrawUsage)
  sparks.visible = false
  sparks.frustumCulled = false
  for (let i = 0; i < 160; i++) sparks.setColorAt(i, i % 3 ? (i % 2 ? orange : blue) : new Color('white'))
  scene.add(sparks)

  const sun = new DirectionalLight('white', 2.6)
  const sky = new HemisphereLight('white', 'white', 1.1)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 })
  scene.add(sun, sun.target, sky)
  let light: Texture | undefined
  const toSun = new Vector3(0, 1, 0)
  const dayFog = new Color()
  const nightFog = new Color('#0a1130')
  const base = { sun: 1, sky: 1, room: 0.4 }
  function dress(night: boolean) {
    const ground = cssColor('--ground')
    scene.background = null
    scene.fog = new Fog(ground, 60, 190)
    dayFog.copy(ground)
    light?.dispose()
    light = skyLight(renderer!)
    scene.environment = light
    scene.environmentIntensity = night ? 0.6 : 0.42
    white.color.set(night ? '#8f9cc0' : '#eceff6')
    stone.color.set(night ? '#5d6b92' : '#b9c4d8')
    ink.color.set(night ? '#c4cee8' : '#2b3a5c')
    toSun.copy(sunDirection())
    toSun.y = Math.max(0.45, toSun.y)
    toSun.normalize()
    sun.intensity = night ? 1 : 1.9
    sky.color.copy(cssColor('--sky-a')).lerp(new Color('white'), 0.5)
    sky.groundColor.copy(cssColor('--sky-b'))
    sky.intensity = night ? 0.6 : 0.95
    for (const mat of [orangeMat, blueMat]) {
      mat.emissive.copy(mat.color)
      mat.emissiveIntensity = night ? 0.45 : 0.06
    }
    Object.assign(base, { sun: sun.intensity, sky: sky.intensity, room: scene.environmentIntensity })
    if (!running) draw(0)
  }

  // State.
  let s = Math.max(0, at[0]! - 9)
  let x = 0
  let v = 0
  let vx = 0
  let y = 0
  let vy = 0
  let goal: number | undefined
  let joined = false
  let opened = 0
  let opening = false
  let dusk = 0
  let celebrating = 0
  let running = false
  let raf = 0
  let before = 0
  const controls: JourneyControls = { x: 0, y: 0, jump: false }
  const collected: string[] = []
  const eye = new Vector3()
  const focus = new Vector3()
  const roll = new Quaternion()
  const axis = new Vector3()
  const burst: { p: Vector3; v: Vector3 }[] = []
  let told = ''
  function tell() {
    const stop = at.reduce((best, d, i) => (Math.abs(d - s) < Math.abs(at[best]! - s) ? i : best), 0)
    const state = {
      stop: Math.abs(at[stop]! - s) < 13 ? stop : -1,
      collected: [...collected],
      helpers: joined,
      atGate: s > last - 8 && !opening,
      dusk: opening,
      done: opening && s > last + 1,
      progress: s / LENGTH,
    }
    const now = `${state.stop}${collected.length}${joined}${state.atGate}${state.dusk}${state.done}${Math.round(state.progress * 200)}`
    if (now !== told) {
      told = now
      report(state)
    }
  }
  const take = (orb: Orb) => {
    orb.taken = 0.001
    orb.from = orb.mesh.position.clone()
    if (orb.skill) collected.push(orb.name)
  }

  function move(dt: number, time: number) {
    let push = controls.y
    let steer = controls.x
    if (goal !== undefined) {
      if (push || steer) goal = undefined
      else {
        const left = goal - s
        const next = orbs.filter((orb) => orb.skill && !orb.taken && orb.s > s && orb.s < s + 9)[0]
        push = Math.max(-0.85, Math.min(0.85, left / 9)) * (next && left > 0 && Math.abs(next.x - x) > 1.2 ? 0.45 : 1)
        steer = Math.max(-1, Math.min(1, ((next && left > 0 ? next.x : 0) - x) * 2.4))
        if (Math.abs(left) < 0.6 && Math.abs(v) < 1.5) goal = undefined
      }
    }
    v += (push * 27 - v * 1.35) * dt
    vx += (steer * 42 - vx * 4.2) * dt
    s += v * dt
    x += vx * dt
    if (Math.abs(x) > HALF - RADIUS) {
      x = Math.sign(x) * (HALF - RADIUS)
      vx *= -0.45
    }
    if (s < 2) {
      s = 2
      v = Math.max(0, v)
    }
    const wall = opening ? LENGTH - 7 : last - 2.2
    if (s > wall) {
      s = wall
      v = Math.min(0, v * -0.3)
    }
    if (controls.jump && y === 0) vy = 9.5
    controls.jump = false
    vy -= 26 * dt
    y = Math.max(0, y + vy * dt)
    if (y === 0) vy = Math.max(0, -vy * 0.3 - 0.9)
    if (!joined && helpersFrom > 0 && s > at[helpersFrom]! - 1) {
      joined = true
      helpers.forEach((h) => {
        h.mesh.visible = true
        h.mesh.position.set(...gatePoint(at[helpersFrom]!))
      })
    }
    if (opening) opened = Math.min(1, opened + dt * 0.8)

    for (const orb of orbs) {
      if (!orb.taken && Math.abs(orb.s - s) < 1.5 && Math.abs(orb.x - x) < 1.5 && y < 2) take(orb)
      if (orb.taken && orb.taken < 1) {
        orb.taken = Math.min(1, orb.taken + dt * 2.6)
        orb.mesh.position
          .lerpVectors(orb.from!, ball.position, orb.taken ** 2)
          .setY(orb.mesh.position.y + Math.sin(orb.taken * Math.PI) * 1.6)
        orb.mesh.scale.setScalar(Math.max(0.001, 1 - orb.taken))
        orb.mesh.visible = orb.taken < 1
      } else if (!orb.taken) {
        orb.mesh.children[0]!.rotation.y = time * 1.4 + orb.s
        const tag = orb.mesh.children[1] as Sprite | undefined
        if (tag) tag.material.opacity = Math.max(0, Math.min(1, (30 - (orb.s - s)) / 8))
      }
    }
    if (joined)
      helpers.forEach((helper, i) => {
        if (helper.target?.taken) helper.target = undefined
        helper.target ??= orbs.find(
          (orb) =>
            !orb.taken &&
            !orb.skill &&
            orb.s > s - 3 &&
            orb.s < s + 16 &&
            !helpers.some((other) => other.target === orb),
        )
        const home = pointAt(s + 2.4 + Math.sin(time * 1.3 + i * 2) * 0.6, (i - 1) * 2.3).setY(
          ball.position.y + 0.5 + Math.sin(time * 2.4 + i * 2) * 0.35,
        )
        const to = helper.target ? helper.target.mesh.position : home
        helper.mesh.position.lerp(to, 1 - Math.exp(-dt * (helper.target ? 6.5 : 4)))
        if (helper.target && helper.mesh.position.distanceTo(helper.target.mesh.position) < 0.8) take(helper.target)
      })
  }
  const pointAt = (d: number, across: number) => {
    const { at: p, side } = frame(d)
    return p.clone().addScaledVector(side, across)
  }
  const gatePoint = (d: number): [number, number, number] => {
    const p = pointAt(d, 8)
    return [p.x, p.y + 5, p.z]
  }

  function draw(dt: number, time = performance.now() / 1000) {
    const here = frame(s)
    const old = ball.position.clone()
    shine(s)
    ball.position.copy(here.at).addScaledVector(here.side, x)
    ball.position.y += RADIUS + y
    const step = ball.position.clone().sub(old).setY(0)
    const size = step.length()
    if (dt && size > 0.0001 && size < 5) {
      axis.set(step.z, 0, -step.x).normalize()
      ball.quaternion.premultiply(roll.setFromAxisAngle(axis, size / RADIUS))
    }
    // The camera follows, and looks towards the island when the ball slows down there.
    const near = at.findIndex((d) => Math.abs(d - s) < 11)
    const calm = Math.max(0, 1 - Math.abs(v) / 9)
    const tall = camera.aspect < 0.8
    const back = pointAt(s - (tall ? 15 : 12), x * 0.55).setY(here.at.y + (tall ? 8.5 : 6.2) + calm * 1.2)
    const look = pointAt(s + 7, x * 0.4).setY(here.at.y + 2.2)
    if (near > 0 && near < count - 1) {
      look.addScaledVector(here.side, 3.4 * calm)
      back.addScaledVector(here.side, -2.6 * calm)
    }
    // Night falls behind the gate, and the camera looks up at the sky.
    if (opening) {
      dusk = still() ? 1 : Math.min(1, dusk + dt * 0.45)
      ;(scene.fog as Fog).color.lerpColors(dayFog, nightFog, dusk)
      sun.intensity = base.sun * (1 - dusk * 0.82)
      sky.intensity = base.sky * (1 - dusk * 0.7)
      scene.environmentIntensity = base.room * (1 - dusk * 0.5)
      for (const mat of [orangeMat, blueMat]) mat.emissiveIntensity = Math.max(mat.emissiveIntensity, dusk * 0.6)
      finale.group.visible = true
      names.at(-1)!.visible = false
      finale.draw(dt, time, renderer!.domElement.height * 0.9, still())
      const up = Math.min(1, Math.max(0, (s - last) / (LENGTH - 8 - last))) ** 2
      back.lerp(
        end.at
          .clone()
          .addScaledVector(end.ahead, tall ? -22 : -15)
          .setY(end.at.y + 5),
        up,
      )
      look.lerp(finale.group.position.clone().setY(square.y + (tall ? -1 : 5.5)), up)
      // A narrow screen sees wider, and the sentence shrinks to stay inside.
      if (tall) {
        camera.fov = 48 + 20 * up
        camera.updateProjectionMatrix()
        finale.group.scale.setScalar(Math.min(1, camera.aspect * 1.9))
      }
    }
    const ease = dt ? 1 - Math.exp(-dt * 4.2) : 1
    eye.lerp(back, ease)
    focus.lerp(look, ease)
    camera.position.copy(eye)
    camera.lookAt(focus)
    sun.position.copy(ball.position).addScaledVector(toSun, 50)
    sun.target.position.copy(ball.position)
    if (!still()) {
      turning.forEach(({ mesh, speed }) => {
        mesh.rotation.y = time * speed
      })
      pulsing.forEach((mesh, i) => mesh.scale.setScalar(1 + Math.sin(time * 2 - i * 0.9) * 0.05))
      drift.position.y = Math.sin(time * 0.25) * 1.2
    }
    const swing = 1 - (1 - opened) ** 3
    doors.forEach(({ door, way }) => {
      door.position.x = way * (2.25 + swing * 4.6)
      door.scale.setScalar(1 - swing * 0.55)
    })
    if (celebrating > 0) {
      celebrating -= dt
      sparks.visible = celebrating > 0
      burst.forEach((bit, i) => {
        bit.v.y -= 9 * dt
        bit.p.addScaledVector(bit.v, dt)
        sparks.setMatrixAt(
          i,
          matrix.compose(
            bit.p,
            roll.setFromAxisAngle(axis.set(1, i % 2, i % 3).normalize(), time * 4 + i),
            new Vector3(1, 1, 1),
          ),
        )
      })
      sparks.instanceMatrix.needsUpdate = true
    }
    renderer!.render(scene, camera)
  }
  function loop(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    move(dt, now / 1000)
    draw(dt, now / 1000)
    tell()
    raf = running ? requestAnimationFrame(loop) : 0
  }
  return {
    controls,
    total: SKILLS,
    dress,
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      if (!running) draw(0)
    },
    run(value: boolean) {
      if (value === running) return
      running = value
      cancelAnimationFrame(raf)
      if (value) {
        before = performance.now()
        raf = requestAnimationFrame(loop)
      }
    },
    /** Rolls to a stop by itself. Without motion, it is simply there. */
    go(stop: number) {
      const to = stop === count - 1 ? last - 4 : at[stop]!
      if (!still()) {
        goal = to
        return
      }
      s = to
      v = 0
      orbs
        .filter((orb) => !orb.taken && orb.s < s)
        .forEach((orb) => {
          take(orb)
          orb.taken = 1
          orb.mesh.visible = false
        })
      eye.copy(pointAt(s - 12, 0))
      draw(0)
      tell()
    },
    open() {
      if (opening) return
      opening = true
      goal = LENGTH - 8
      if (!still()) {
        celebrating = 4.5
        for (let i = 0; i < 160; i++)
          burst.push({
            p: gateFrame.at.clone().setY(gateFrame.at.y + 4),
            v: new Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.35, Math.random() - 0.5).multiplyScalar(17),
          })
      } else {
        opened = 1
        s = LENGTH - 8
        goal = undefined
      }
    },
    /** One more round of fireworks. */
    again: () => finale.again(),
    view: () => ({ s, v, running }),
    destroy() {
      running = false
      cancelAnimationFrame(raf)
      scene.traverse((item) => {
        const { geometry, material } = item as Mesh
        geometry?.dispose?.()
        for (const one of [material].flat()) {
          ;(one as SpriteMaterial | undefined)?.map?.dispose()
          one?.dispose?.()
        }
      })
      little.destroy()
      light?.dispose()
      renderer.dispose()
    },
  }
}
export type Journey = NonNullable<ReturnType<typeof createJourney>>
