// A software factory: an idea rolls along one line and leaves as a working app. The camera follows it from station to station.
import {
  BufferAttribute,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  ConeGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DynamicDrawUsage,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  BufferGeometry,
  type Material,
  type Sprite,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** What the agents build, block by block: H and O are orange, b is blue, w is white. */
const SCREENS: Record<string, string> = {
  split: 'HHHHHHH|.......|wwwwwww|.......|bb.bb.b|.......|.OOOOO.',
  breathe: 'HHHHHHH|..bbb..|.bwwwb.|.bwOwb.|.bwwwb.|..bbb..|.......',
  pick: 'HHHHHHH|www....|.......|OOOOOOO|.......|wwww...|wwwww..',
}
const CUBES = 49
const GAP = 6.2
export type Station = 0 | 1 | 2 | 3 | 4 | 5 | 6

export function createFactory(canvas: HTMLCanvasElement, names: string[], still: () => boolean) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 120)
  const paint = (color: string, roughness = 0.35) =>
    new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, envMapIntensity: 0.5 })
  const orange = paint('#ff6a13')
  const blue = paint('#2f7cf6')
  const wall = new MeshStandardMaterial({ roughness: 0.9 })
  const pane = new MeshStandardMaterial({ roughness: 0.3 })
  const bulb = new MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffdf9e' })
  const wood = new MeshStandardMaterial({ color: '#c49a6c', roughness: 0.9 })
  const visor = new MeshStandardMaterial({ color: '#0a1230', roughness: 0.2 })
  const eyes = new MeshStandardMaterial({ color: '#d6efff', emissive: '#9ed6ff' })
  const skin = (color: string) => new MeshStandardMaterial({ color, roughness: 0.7 })
  const first = 1 + Math.floor(Math.random() * 9999)
  const symbiose = littleSymbiose()
  const white = new MeshStandardMaterial({ roughness: 0.6 })
  const ink = new MeshStandardMaterial({ roughness: 0.5 })
  const signal = new MeshStandardMaterial({ color: '#8fa3c7', emissive: '#8fa3c7', emissiveIntensity: 0.5 })
  const glass = new MeshPhysicalMaterial({
    color: '#9cc4ff',
    roughness: 0.08,
    transparent: true,
    opacity: 0.4,
    clearcoat: 1,
  })
  const add = (to: Group | Scene, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(shape, material)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    to.add(mesh)
    return mesh
  }
  const X = (station: number) => (station - 3) * GAP
  const LONG = GAP * 7.4
  const HALL = GAP * 11.4

  add(scene, new RoundedBoxGeometry(HALL, 0.8, 9.6, 5, 0.4), white, 0, -0.75, -0.4).castShadow = false
  /** Many copies of one shape, in one draw. */
  const many = (shape: BufferGeometry, material: Material, spots: [number, number, number][], turn = 0) => {
    const mesh = new InstancedMesh(shape, material, spots.length)
    const one = new Object3D()
    one.rotation.x = turn
    spots.forEach((spot, i) => {
      one.position.set(...spot)
      one.updateMatrix()
      mesh.setMatrixAt(i, one.matrix)
    })
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const each = (count: number, step: number) => Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * step)
  // The hall: a wall with tall windows, steel columns, a beam, and a lamp between two stations.
  add(scene, new BoxGeometry(HALL, 8, 0.3), wall, 0, 3.6, -4.9)
  many(
    new RoundedBoxGeometry(1.55, 2.9, 0.1, 3, 0.12),
    pane,
    each(33, GAP / 3)
      .filter((_, i) => i % 3 !== 1)
      .map((x) => [x, 3.1, -4.72]),
  ).castShadow = false
  many(
    new BoxGeometry(0.07, 2.9, 0.06),
    wall,
    each(33, GAP / 3)
      .filter((_, i) => i % 3 !== 1)
      .map((x) => [x, 3.1, -4.66]),
  )
  many(
    new BoxGeometry(1.55, 0.07, 0.06),
    wall,
    each(33, GAP / 3)
      .filter((_, i) => i % 3 !== 1)
      .flatMap(
        (x) =>
          [
            [x, 2.6, -4.66],
            [x, 3.6, -4.66],
          ] as [number, number, number][],
      ),
  )
  many(
    new RoundedBoxGeometry(0.34, 8, 0.4, 2, 0.06),
    ink,
    each(12, GAP).map((x) => [x, 3.6, -4.55]),
  )
  add(scene, new RoundedBoxGeometry(HALL, 0.28, 0.4, 2, 0.06), ink, 0, 5.6, -4.4)
  const lamps: [number, number, number][] = each(10, GAP).map((x) => [x, 4.75, -1.9])
  many(
    new CylinderGeometry(0.025, 0.025, 3, 6),
    ink,
    lamps.map(([x, y, z]) => [x, y + 1.7, z]),
  )
  many(new ConeGeometry(0.62, 0.5, 32, 1, true), ink, lamps)
  many(
    new SphereGeometry(0.2, 20, 14),
    bulb,
    lamps.map(([x, y, z]) => [x, y - 0.12, z]),
  ).castShadow = false
  // Yellow and dark stripes keep people away from the line.
  const tape = document.createElement('canvas')
  tape.width = tape.height = 32
  {
    const ink = tape.getContext('2d')!
    ink.fillStyle = '#ffc23b'
    ink.fillRect(0, 0, 32, 32)
    ink.fillStyle = '#26314d'
    for (const at of [-32, 0, 32]) {
      ink.beginPath()
      ink.moveTo(at, 32)
      ink.lineTo(at + 16, 32)
      ink.lineTo(at + 48, 0)
      ink.lineTo(at + 32, 0)
      ink.fill()
    }
  }
  const stripes = new CanvasTexture(tape)
  stripes.wrapS = RepeatWrapping
  stripes.repeat.set(LONG / 0.3, 1)
  stripes.colorSpace = SRGBColorSpace
  const tapes = new MeshStandardMaterial({ map: stripes, roughness: 0.8 })
  for (const z of [-1.62, 1.62]) add(scene, new BoxGeometry(LONG, 0.02, 0.26), tapes, 0, -0.34, z)
  const strip = document.createElement('canvas')
  strip.width = 64
  strip.height = 8
  const pen = strip.getContext('2d')!
  pen.fillStyle = '#33415f'
  pen.fillRect(0, 0, 64, 8)
  pen.fillStyle = '#4d5f85'
  pen.fillRect(0, 0, 8, 8)
  const tread = new CanvasTexture(strip)
  tread.wrapS = tread.wrapT = RepeatWrapping
  tread.repeat.set(LONG / 1.4, 1)
  add(
    scene,
    new RoundedBoxGeometry(LONG, 0.4, 2.3, 3, 0.15),
    new MeshStandardMaterial({ map: tread, roughness: 0.8 }),
    0,
    0,
    0,
  )
  for (const z of [-1.28, 1.28]) add(scene, new RoundedBoxGeometry(LONG, 0.5, 0.16, 2, 0.07), ink, 0, 0.05, z)
  const rollers = each(76, LONG / 77)
  many(
    new CylinderGeometry(0.13, 0.13, 0.06, 18),
    signal,
    rollers.map((x) => [x, 0.05, 1.38]),
    Math.PI / 2,
  )
  const drums = [-1, 1].map((side) => {
    const drum = add(scene, new CylinderGeometry(0.34, 0.34, 2.3, 32), ink, (side * LONG) / 2, 0, 0)
    drum.rotation.x = Math.PI / 2
    return drum
  })
  // Pallets along the wall, and the carrier that feeds the stations: an agent too, with the same eyes.
  const crate = (to: Group | Scene, x: number, y: number, z: number, size = 0.72) => {
    add(to, new RoundedBoxGeometry(size, size, size, 2, 0.05), wood, x, y + size / 2, z)
    add(to, new BoxGeometry(size + 0.02, 0.1, size + 0.02), orange, x, y + size / 2, z)
  }
  for (const x of [-2.5, 0.5, 3.5].map((one) => one * GAP)) {
    add(scene, new BoxGeometry(2, 0.14, 1), wood, x, -0.26, -3.9)
    crate(scene, x - 0.45, -0.19, -3.9)
    crate(scene, x + 0.4, -0.19, -3.9)
    crate(scene, x - 0.05, 0.53, -3.9)
  }
  const carrier = new Group()
  scene.add(carrier)
  carrier.position.set(0, -0.35, 3.1)
  add(carrier, new RoundedBoxGeometry(1.7, 0.5, 1.05, 4, 0.16), blue, 0, 0.42, 0)
  const face = add(carrier, new RoundedBoxGeometry(0.1, 0.3, 0.72, 3, 0.05), visor, 0.84, 0.46, 0)
  for (const z of [-0.16, 0.16])
    add(face as unknown as Group, new CapsuleGeometry(0.045, 0.08, 4, 10), eyes, 0.05, 0, z)
  for (const x of [-0.5, 0.5])
    for (const z of [-0.45, 0.45]) {
      const wheel = add(carrier, new CylinderGeometry(0.19, 0.19, 0.14, 20), ink, x, 0.19, z)
      wheel.rotation.x = Math.PI / 2
    }
  crate(carrier, -0.3, 0.67, 0, 0.6)

  const stations = names.map((_, i) => {
    const g = new Group()
    g.position.x = X(i)
    scene.add(g)
    return g
  })
  let signs: Sprite[] = []
  let painted = ''
  /** The names over the stations take the colours of the look. */
  function name(person: string, key: string) {
    if (painted === person + key) return
    painted = person + key
    for (const one of signs) {
      one.material.map?.dispose()
      one.material.dispose()
      one.removeFromParent()
    }
    signs = names.map((text, i) => {
      const own = i === 0 || i === 5
      const sign = label(text, 0.62, own ? '#1a0d02' : '#fff', own ? person : key)
      sign.position.set(0, 4.55, -1.8)
      stations[i]!.add(sign)
      return sign
    })
  }
  const agents: Group[] = []
  const people: Group[] = []
  const turning: Object3D[] = []
  const person = (g: Group, x: number, z: number) => {
    // Another crew at each visit: a face, some hair, sometimes a beard, and a hard hat for everybody.
    const who = personOf(first + people.length)
    const one = new Group()
    const hair = skin(who.hair)
    one.position.set(x, -0.35, z)
    one.scale.set(1, 0.92 + ((first + people.length * 3) % 5) * 0.04, 1)
    add(one, new CapsuleGeometry(0.42, 0.75, 8, 24), orange, 0, 0.8, 0)
    add(one, new SphereGeometry(0.36, 24, 18), skin(who.skin), 0, 1.9, 0)
    if (who.back) add(one, new CapsuleGeometry(0.3, 0.3, 8, 20), hair, 0, 1.75, -0.17)
    else if (who.top) add(one, new SphereGeometry(0.375, 24, 18), hair, 0, 1.94, -0.05)
    if (who.beard) add(one, new SphereGeometry(0.3, 20, 14), hair, 0, 1.75, 0.1)
    add(one, new SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 1.98, 0)
    add(one, new CylinderGeometry(0.5, 0.52, 0.05, 32), white, 0, 1.99, 0.06)
    for (const side of [-1, 1]) {
      add(one, new SphereGeometry(0.045, 10, 8), visor, side * 0.13, 1.89, 0.34)
      const arm = add(one, new CapsuleGeometry(0.12, 0.55, 6, 14), orange, side * 0.5, 0.95, 0.2)
      arm.rotation.set(-0.7, 0, side * 0.18)
    }
    g.add(one)
    people.push(one)
  }
  /** An agent is a Symbiose that floats beside the line. The ones in front turn a little towards the visitor. */
  const agent = (g: Group, x: number, z: number, y = 1.55) => {
    const one = symbiose.make(0.72)
    one.position.set(x, y, z)
    one.rotation.y = z > 0 ? -Math.sign(x) * 0.9 : -x * 0.22
    one.userData.y = y
    g.add(one)
    agents.push(one)
  }
  person(stations[0]!, -1.3, -2.4)
  person(stations[0]!, 0.9, -2.7)
  {
    // The specification: a page between a person and an agent.
    const g = stations[1]!
    person(g, -1.9, -2.3)
    agent(g, 1.9, -2.4)
    add(g, new RoundedBoxGeometry(2.1, 2.7, 0.14, 4, 0.08), white, 0, 1.75, -2.5)
    for (let i = 0; i < 5; i++)
      add(
        g,
        new RoundedBoxGeometry([1.1, 1.5, 1.3, 1.5, 0.8][i]!, 0.13, 0.06, 2, 0.03),
        i ? ink : orange,
        -0.75 + [1.1, 1.5, 1.3, 1.5, 0.8][i]! / 2,
        2.65 - i * 0.42,
        -2.4,
      )
  }
  for (const [x, z] of [
    [-1.7, -2.5],
    [1.7, -2.5],
    [-2.5, 2.3],
    [2.5, 2.3],
  ] as const)
    agent(stations[2]!, x, z, z > 0 ? 0.75 : 1.75)
  {
    const arch = add(stations[3]!, new TorusGeometry(2.05, 0.3, 24, 80, Math.PI), white, 0, 0.1, 0)
    arch.rotation.y = Math.PI / 2
    const light = add(stations[3]!, new TorusGeometry(2.05, 0.1, 16, 80, Math.PI), signal, 0.27, 0.1, 0)
    light.rotation.y = Math.PI / 2
    const other = add(stations[3]!, new TorusGeometry(2.05, 0.1, 16, 80, Math.PI), signal, -0.27, 0.1, 0)
    other.rotation.y = Math.PI / 2
    agent(stations[3]!, 0, -3.1, 2.1)
  }
  {
    const shield = new Group()
    shield.position.y = 1.7
    stations[4]!.add(shield)
    for (let i = 0; i < 3; i++) {
      const ring = add(shield, new TorusGeometry(1.95 + i * 0.16, 0.07, 12, 80), i % 2 ? orange : blue)
      ring.rotation.set(i * 1.05, i * 0.8, 0)
    }
    turning.push(shield)
  }
  const barrier = new Group()
  {
    const g = stations[5]!
    person(g, -0.9, -2.5)
    add(g, new CylinderGeometry(0.2, 0.26, 1.7, 20), ink, 1.7, 0.5, -1.75)
    barrier.position.set(1.7, 1.25, -1.75)
    g.add(barrier)
    add(barrier, new RoundedBoxGeometry(0.2, 0.2, 3.6, 3, 0.09), orange, 0, 0, 1.8)
  }
  const rocket = new Group()
  {
    const g = stations[6]!
    add(g, new CylinderGeometry(1.9, 2.1, 0.3, 64), ink, 0, 0.25, 0)
    rocket.position.y = 0.5
    g.add(rocket)
    for (const side of [-1, 1]) {
      add(rocket, new CapsuleGeometry(0.32, 1.5, 8, 24), white, side * 1.65, 1.2, -0.3)
      add(rocket, new CylinderGeometry(0.2, 0.36, 0.4, 20), orange, side * 1.65, 0.1, -0.3)
    }
  }

  // The work in progress: an idea, then a page, then the app itself.
  const work = new Group()
  scene.add(work)
  const idea = add(work, new SphereGeometry(0.55, 40, 28), orange)
  const page = new Group()
  work.add(page)
  add(page, new RoundedBoxGeometry(1.7, 2.2, 0.12, 4, 0.07), white)
  for (let i = 0; i < 4; i++)
    add(page, new RoundedBoxGeometry(1.1, 0.12, 0.05, 2, 0.02), i ? ink : orange, 0, 0.65 - i * 0.4, 0.08)
  const device = add(work, new RoundedBoxGeometry(2.5, 2.7, 0.2, 5, 0.18), ink, 0, 0, -0.18)
  const shell = add(work, new SphereGeometry(1.85, 40, 28), glass)
  shell.castShadow = false
  const swarm = new InstancedMesh(
    new RoundedBoxGeometry(0.3, 0.3, 0.24, 2, 0.05),
    new MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6 }),
    CUBES,
  )
  swarm.instanceMatrix.setUsage(DynamicDrawUsage)
  swarm.frustumCulled = false
  swarm.castShadow = true
  work.add(swarm)
  const dummy = new Object3D()
  const end = new Vector3()
  const from = new Vector3()
  const smooth = (v: number) => {
    const c = Math.min(1, Math.max(0, v))
    return c * c * (3 - 2 * c)
  }
  let screen = SCREENS.split!.replaceAll('|', '')
  let stage: 'idea' | 'page' | 'app' = 'idea'
  let built = 0
  let target = 0
  let fault = false
  let safe = false
  let glad = 0
  let busy = -1
  let open = 0
  let away = 0
  const COLORS: Record<string, string> = { H: '#ff6a13', O: '#ff8d47', b: '#2f7cf6', w: '#eef2fa' }
  // Sparks fly from the hands while the agents build.
  const SPARKS = 90
  const hot = new Float32Array(SPARKS * 3)
  const sparks = new Points(
    new BufferGeometry().setAttribute('position', new BufferAttribute(hot, 3)),
    new PointsMaterial({ color: '#ffb347', size: 0.09, transparent: true, depthWrite: false }),
  )
  sparks.frustumCulled = false
  scene.add(sparks)
  function burn(time: number) {
    for (let i = 0; i < SPARKS; i++) {
      const life = (time * 1.7 + i * 0.137) % 1
      const way = i * 2.4 + Math.floor(time * 1.7 + i * 0.137)
      const side = i % 2 ? 1 : -1
      hot.set(
        [
          x + side * 1.1 + Math.cos(way) * life * 1.1,
          2.1 + Math.sin(way * 1.7) * 0.5 + life * 0.6 - life * life * 2.6,
          Math.sin(way) * life * 1.1 + 0.3,
        ],
        i * 3,
      )
    }
    sparks.geometry.attributes.position!.needsUpdate = true
  }
  function pose(time: number) {
    for (let i = 0; i < CUBES; i++) {
      const kind = screen[i]!
      const late = (i / CUBES) * 0.6
      const t = smooth((built - late) / 0.4)
      const a = i * 2.4 + time * 1.6
      const broken = fault && i === 24
      end.set(((i % 7) - 3) * 0.32, (3 - Math.floor(i / 7)) * 0.34, broken ? 0.55 + Math.sin(time * 9) * 0.1 : 0.05)
      from.set(Math.cos(a) * 2.5, Math.sin(i * 1.3) * 1.1 + 0.4, Math.sin(a) * 2.5)
      dummy.position.lerpVectors(from, end, t)
      dummy.rotation.set((1 - t) * a, (1 - t) * a, broken ? time * 3 : 0)
      dummy.scale.setScalar(kind === '.' && !broken ? 0.001 : built > 0 ? 1 : 0.001)
      dummy.updateMatrix()
      swarm.setMatrixAt(i, dummy.matrix)
      swarm.setColorAt(i, new Color(broken ? '#e5484d' : (COLORS[kind] ?? '#fff')))
    }
    swarm.instanceMatrix.needsUpdate = true
    if (swarm.instanceColor) swarm.instanceColor.needsUpdate = true
  }

  const sun = new DirectionalLight('white', 2)
  const sky = new HemisphereLight('white', '#c9d3ea', 1)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 })
  scene.add(sun, sun.target, sky)
  const toSun = new Vector3(0, 1, 0)
  let light: Texture | undefined
  let frame = 0
  let running = false
  let before = 0
  let x = X(0)
  let eye = X(0)
  let far = 1
  let near = 1
  let move: { from: number; to: number; t: number; seconds: number; done: () => void } | undefined
  const timers = new Set<() => void>()

  function draw(dt: number) {
    const time = performance.now() / 1000
    const quiet = still()
    if (move) {
      move.t = Math.min(1, move.t + dt / move.seconds)
      x = move.from + (move.to - move.from) * smooth(move.t)
      if (move.t === 1) {
        const { done } = move
        move = undefined
        done()
      }
    }
    built = quiet ? target : built + Math.sign(target - built) * Math.min(Math.abs(target - built), dt * 0.55)
    glad = Math.max(0, glad - dt * 0.7)
    open += ((stage === 'app' && x > X(5) + 0.4 ? 1 : 0) - open) * (quiet ? 1 : 0.08)
    if (away > 0 && away < 1) away = Math.min(1, away + dt * 0.45)
    const lift = away ** 2 * 6.5
    work.position.set(x, 1.95 + (quiet ? 0 : Math.sin(time * 2) * (away === 1 ? 0.16 : 0.06)) + lift, 0)
    work.rotation.y = quiet ? 0 : Math.sin(time * 0.9) * 0.16
    work.rotation.z = Math.sin(glad * 12) * glad * 0.12
    idea.visible = stage === 'idea'
    page.visible = stage === 'page'
    device.visible = swarm.visible = stage === 'app'
    shell.visible = safe && stage === 'app'
    if (stage === 'app') pose(quiet ? 0 : time)
    idea.scale.setScalar(1 + (quiet ? 0 : Math.sin(time * 3) * 0.06))
    sparks.visible = !quiet && busy === 2 && built < target
    if (sparks.visible) burn(time)
    barrier.rotation.x = -open * 1.25
    rocket.position.y = 0.5 + lift
    if (!quiet) {
      if (move) {
        const way = dt * Math.sign(move.to - move.from)
        tread.offset.x -= way * 1.6
        for (const drum of drums) drum.rotation.y += way * 6
      }
      // The carrier goes up and down the hall, and turns around at each end.
      const lap = (time * 0.05) % 2
      const road = LONG * 0.46
      carrier.position.x = lap < 1 ? -road + smooth(lap) * road * 2 : road - smooth(lap - 1) * road * 2
      carrier.rotation.y = lap < 1 ? 0 : Math.PI
      // They float, and their hands work when the app is in front of them.
      agents.forEach((one, i) => {
        const here = one.parent === stations[busy]
        const beat = time * (here ? 7 : 1.6) + i * 1.7
        one.position.y = one.userData.y + Math.sin(time * 1.6 + i * 2.1) * 0.09
        one.rotation.z = Math.sin(beat * 0.5) * (here ? 0.09 : 0.03)
        one.children.forEach((hand, side) => {
          if (side)
            hand.position.set(
              (side === 1 ? -1 : 1) * (here ? 0.95 : 1.18),
              (here ? -0.25 : -0.6) + Math.sin(beat + side * Math.PI) * (here ? 0.28 : 0.06),
              here ? 0.95 : 0.45,
            )
        })
      })
      people.forEach((one, i) => {
        one.position.y = -0.35 + Math.abs(Math.sin(time * (one.parent === stations[busy] ? 5 : 1.8) + i)) * 0.1
      })
      turning.forEach((one) => {
        one.rotation.y += dt * (busy === 4 ? 3 : 0.5)
        one.rotation.x += dt * 0.2
      })
    }
    eye += (x - eye) * (quiet || !dt ? 1 : 1 - Math.exp(-dt * 3.4))
    const back = far / near
    camera.position.set(eye + 1.6 * back, 1.75 + (4.6 * far - 1.75) / near + lift * 0.5, 12.4 * back)
    camera.lookAt(eye, 1.75 + lift * 0.72, 0)
    sun.position.set(eye, 0, 0).addScaledVector(toSun, 26)
    sun.target.position.set(eye, 0, 0)
    renderer!.render(scene, camera)
  }
  function tick(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    draw(dt)
    frame = running && !still() ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame && running) {
      before = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const rest = (seconds: number) =>
    still()
      ? (draw(0), Promise.resolve())
      : new Promise<void>((done) => {
          const id = setTimeout(end, seconds * 1000)
          const end_ = end
          function end() {
            clearTimeout(id)
            timers.delete(end_)
            done()
          }
          timers.add(end)
        })
  const tint = (color: string) => {
    signal.color.set(color)
    signal.emissive.set(color)
  }
  return {
    rest,
    zoom(value: number) {
      near = value
      if (!frame) draw(0)
    },
    begin(id: string) {
      screen = SCREENS[id]!.replaceAll('|', '')
      stage = 'idea'
      built = target = away = 0
      fault = safe = false
      x = eye = X(0)
      busy = 0
      tint('#8fa3c7')
      wake()
      draw(0)
    },
    /** Rolls to a station, and wakes it up. */
    go(station: Station, seconds = 1.4) {
      busy = -1
      const to = X(station)
      if (still()) {
        x = to
        busy = station
        draw(0)
        return Promise.resolve()
      }
      return new Promise<void>((done) => {
        move = {
          from: x,
          to,
          t: 0,
          seconds,
          done: () => {
            busy = station
            done()
          },
        }
        wake()
      })
    },
    write() {
      stage = 'page'
      glad = 0.6
      wake()
      draw(0)
    },
    /** The agents assemble the app. `broken` leaves one fault in it. */
    async build(broken: boolean) {
      stage = 'app'
      built = 0
      target = 1
      fault = broken
      wake()
      await rest(2.2)
    },
    async test() {
      tint('#8fa3c7')
      wake()
      await rest(0.9)
      tint(fault ? '#e5484d' : '#30a46c')
      glad = fault ? 1 : 0.3
      await rest(0.9)
      return !fault
    },
    async repair() {
      await rest(0.8)
      fault = false
      glad = 0.5
      await rest(0.6)
    },
    async protect() {
      await rest(0.8)
      safe = true
      glad = 0.4
      await rest(0.7)
    },
    async launch() {
      await rest(0.5)
      if (still()) {
        away = 1
        draw(0)
        return
      }
      away = 0.001
      wake()
      await rest(1.9)
    },
    dress(night: boolean) {
      light?.dispose()
      light = skyLight(renderer)
      scene.environment = light
      scene.environmentIntensity = night ? 0.6 : 0.45
      const person = cssColor('--person')
      const agent = cssColor('--agent')
      const ground = cssColor('--ground')
      const finish = document.documentElement.dataset.material
      orange.color.copy(person)
      blue.color.copy(agent)
      COLORS.H = `#${person.getHexString()}`
      COLORS.O = `#${person.clone().lerp(new Color('white'), 0.25).getHexString()}`
      COLORS.b = `#${agent.getHexString()}`
      name(COLORS.H, `#${cssHex('--key')}`)
      for (const one of [orange, blue]) {
        one.roughness = finish === 'matte' ? 0.95 : finish === 'soft' ? 0.6 : 0.3
        one.clearcoat = finish === 'glass' ? 0.8 : 0
      }
      wall.color.copy(ground).lerp(new Color(night ? '#46557c' : '#b9c6e2'), night ? 0.35 : 0.5)
      pane.color.copy(night ? new Color('#0d1733') : cssColor('--sky-a').lerp(new Color('white'), 0.25))
      pane.emissive.copy(pane.color)
      pane.emissiveIntensity = night ? 0.5 : 0.35
      bulb.emissiveIntensity = night ? 2.4 : 0.5
      white.color.set(night ? '#a9b5d6' : '#dfe5f1')
      ink.color.set(night ? '#46557c' : '#33415f')
      toSun.copy(sunDirection())
      toSun.y = Math.max(0.6, toSun.y)
      toSun.z = Math.max(0.3, toSun.z)
      toSun.normalize()
      sun.intensity = night ? 1 : 2
      if (!frame) draw(0)
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      far = Math.max(1, 1.25 / camera.aspect)
      camera.updateProjectionMatrix()
      if (!frame) draw(0)
    },
    run(value: boolean) {
      running = value
      if (value) wake()
    },
    destroy() {
      running = false
      cancelAnimationFrame(frame)
      move?.done()
      timers.forEach((end) => end())
      scene.traverse((item) => {
        const { geometry, material } = item as Mesh
        if ((item as Sprite).isSprite) (item as Sprite).material.map?.dispose()
        geometry?.dispose?.()
        ;(material as Material | undefined)?.dispose?.()
      })
      swarm.dispose()
      symbiose.destroy()
      tread.dispose()
      stripes.dispose()
      light?.dispose()
      renderer.dispose()
    },
  }
}
export type Factory = NonNullable<ReturnType<typeof createFactory>>
