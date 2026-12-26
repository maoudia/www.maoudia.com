// A software factory: an idea rolls along one line and leaves as a working app. The camera follows it from station to station.
import { CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, RepeatWrapping, Scene, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material, type Sprite, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** What the agents build, block by block: H and O are orange, b is blue, w is white. */
const SCREENS: Record<string, string> = {
  split: 'HHHHHHH|.......|wwwwwww|.......|bb.bb.b|.......|.OOOOO.',
  breathe: 'HHHHHHH|..bbb..|.bwwwb.|.bwOwb.|.bwwwb.|..bbb..|.......',
  pick: 'HHHHHHH|www....|.......|OOOOOOO|.......|wwww...|wwwww..',
}
const CUBES = 49, GAP = 6.2
export type Station = 0 | 1 | 2 | 3 | 4 | 5 | 6

export function createFactory(canvas: HTMLCanvasElement, names: string[], still: () => boolean) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.1, 120)
  const paint = (color: string, roughness = 0.35) => new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, envMapIntensity: 0.5 })
  const orange = paint('#ff6a13'), blue = paint('#2f7cf6'), white = new MeshStandardMaterial({ roughness: 0.6 }), ink = new MeshStandardMaterial({ roughness: 0.5 })
  const signal = new MeshStandardMaterial({ color: '#8fa3c7', emissive: '#8fa3c7', emissiveIntensity: 0.5 }), glass = new MeshPhysicalMaterial({ color: '#9cc4ff', roughness: 0.08, transparent: true, opacity: 0.4, clearcoat: 1 })
  const add = (to: Group | Scene, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => { const mesh = new Mesh(shape, material); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh }
  const X = (station: number) => (station - 3) * GAP, LONG = GAP * 7.4

  add(scene, new RoundedBoxGeometry(LONG + 1.6, 0.8, 8.5, 5, 0.4), white, 0, -0.75, 0).castShadow = false
  const strip = document.createElement('canvas'); strip.width = 64; strip.height = 8
  const pen = strip.getContext('2d')!; pen.fillStyle = '#33415f'; pen.fillRect(0, 0, 64, 8); pen.fillStyle = '#4d5f85'; pen.fillRect(0, 0, 8, 8)
  const tread = new CanvasTexture(strip); tread.wrapS = tread.wrapT = RepeatWrapping; tread.repeat.set(LONG / 1.4, 1)
  add(scene, new RoundedBoxGeometry(LONG, 0.4, 2.3, 3, 0.15), new MeshStandardMaterial({ map: tread, roughness: 0.8 }), 0, 0, 0)
  for (const z of [-1.28, 1.28]) add(scene, new RoundedBoxGeometry(LONG, 0.5, 0.16, 2, 0.07), ink, 0, 0.05, z)

  const stations = names.map((name, i) => {
    const g = new Group(); g.position.x = X(i); scene.add(g)
    const sign = label(name, 0.62, i === 0 || i === 5 ? '#1a0d02' : '#fff', i === 0 || i === 5 ? '#ff9a55' : i === 6 ? '#15803d' : '#1d4ed8'); sign.position.set(0, 4.55, -1.8); g.add(sign)
    return g
  })
  const arms: Group[] = [], people: Group[] = [], turning: Object3D[] = []
  const person = (g: Group, x: number, z: number) => { const one = new Group(); one.position.set(x, -0.35, z); add(one, new CapsuleGeometry(0.42, 0.75, 8, 24), orange, 0, 0.8, 0); add(one, new SphereGeometry(0.38, 24, 16), orange, 0, 1.95, 0); g.add(one); people.push(one); return one }
  const robot = (g: Group, x: number, z: number) => {
    const base = new Group(); base.position.set(x, -0.35, z); g.add(base); add(base, new CylinderGeometry(0.55, 0.7, 0.5, 32), ink, 0, 0.25, 0)
    const low = new Group(); low.position.y = 0.5; base.add(low); add(low, new SphereGeometry(0.36, 24, 16), blue); add(low, new CapsuleGeometry(0.2, 1.4, 6, 20), blue, 0, 0.95, 0)
    const high = new Group(); high.position.y = 1.9; low.add(high); add(high, new SphereGeometry(0.28, 20, 14), white); add(high, new CapsuleGeometry(0.15, 1, 6, 20), blue, 0, 0.7, 0); add(high, new RoundedBoxGeometry(0.42, 0.22, 0.42, 3, 0.08), orange, 0, 1.38, 0)
    base.rotation.y = Math.atan2(-x, -z); low.rotation.x = 0.35; high.rotation.x = 0.9; arms.push(base)
  }
  person(stations[0]!, -1.3, -2.4); person(stations[0]!, 0.9, -2.7)
  { // The specification: a page between a person and an agent.
    const g = stations[1]!; person(g, -1.9, -2.3); robot(g, 1.9, -2.4); add(g, new RoundedBoxGeometry(2.1, 2.7, 0.14, 4, 0.08), white, 0, 1.75, -2.5)
    for (let i = 0; i < 5; i++) add(g, new RoundedBoxGeometry([1.1, 1.5, 1.3, 1.5, 0.8][i]!, 0.13, 0.06, 2, 0.03), i ? ink : orange, -0.75 + [1.1, 1.5, 1.3, 1.5, 0.8][i]! / 2, 2.65 - i * 0.42, -2.4)
  }
  for (const [x, z] of [[-1.7, -2.5], [1.7, -2.5], [-2.1, 2.5], [2.1, 2.5]] as const) robot(stations[2]!, x, z)
  { const arch = add(stations[3]!, new TorusGeometry(2.05, 0.3, 24, 80, Math.PI), white, 0, 0.1, 0); arch.rotation.y = Math.PI / 2; const light = add(stations[3]!, new TorusGeometry(2.05, 0.1, 16, 80, Math.PI), signal, 0.27, 0.1, 0); light.rotation.y = Math.PI / 2; const other = add(stations[3]!, new TorusGeometry(2.05, 0.1, 16, 80, Math.PI), signal, -0.27, 0.1, 0); other.rotation.y = Math.PI / 2; robot(stations[3]!, 0, -3.1) }
  { const shield = new Group(); shield.position.y = 1.7; stations[4]!.add(shield); for (let i = 0; i < 3; i++) { const ring = add(shield, new TorusGeometry(1.95 + i * 0.16, 0.07, 12, 80), i % 2 ? orange : blue); ring.rotation.set(i * 1.05, i * 0.8, 0) } turning.push(shield) }
  const barrier = new Group()
  { const g = stations[5]!; person(g, -0.9, -2.5); add(g, new CylinderGeometry(0.2, 0.26, 1.7, 20), ink, 1.7, 0.5, -1.75); barrier.position.set(1.7, 1.25, -1.75); g.add(barrier); add(barrier, new RoundedBoxGeometry(0.2, 0.2, 3.6, 3, 0.09), orange, 0, 0, 1.8) }
  const rocket = new Group()
  { const g = stations[6]!; add(g, new CylinderGeometry(1.9, 2.1, 0.3, 64), ink, 0, 0.25, 0); rocket.position.y = 0.5; g.add(rocket); for (const side of [-1, 1]) { add(rocket, new CapsuleGeometry(0.32, 1.5, 8, 24), white, side * 1.65, 1.2, -0.3); add(rocket, new CylinderGeometry(0.2, 0.36, 0.4, 20), orange, side * 1.65, 0.1, -0.3) } }

  // The work in progress: an idea, then a page, then the app itself.
  const work = new Group(); scene.add(work)
  const idea = add(work, new SphereGeometry(0.55, 40, 28), orange), page = new Group(); work.add(page)
  add(page, new RoundedBoxGeometry(1.7, 2.2, 0.12, 4, 0.07), white); for (let i = 0; i < 4; i++) add(page, new RoundedBoxGeometry(1.1, 0.12, 0.05, 2, 0.02), i ? ink : orange, 0, 0.65 - i * 0.4, 0.08)
  const device = add(work, new RoundedBoxGeometry(2.5, 2.7, 0.2, 5, 0.18), ink, 0, 0, -0.18), shell = add(work, new SphereGeometry(1.85, 40, 28), glass); shell.castShadow = false
  const swarm = new InstancedMesh(new RoundedBoxGeometry(0.3, 0.3, 0.24, 2, 0.05), new MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6 }), CUBES); swarm.instanceMatrix.setUsage(DynamicDrawUsage); swarm.frustumCulled = false; swarm.castShadow = true; work.add(swarm)
  const dummy = new Object3D(), end = new Vector3(), from = new Vector3(), smooth = (v: number) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c) }
  let screen = SCREENS.split!.replaceAll('|', ''), stage: 'idea' | 'page' | 'app' = 'idea', built = 0, target = 0, fault = false, safe = false, glad = 0, busy = -1, open = 0, away = 0
  const COLORS: Record<string, string> = { H: '#ff6a13', O: '#ff8d47', b: '#2f7cf6', w: '#eef2fa' }
  function pose(time: number) {
    for (let i = 0; i < CUBES; i++) {
      const kind = screen[i]!, late = i / CUBES * 0.6, t = smooth((built - late) / 0.4), a = i * 2.4 + time * 1.6, broken = fault && i === 24
      end.set((i % 7 - 3) * 0.32, (3 - Math.floor(i / 7)) * 0.34, broken ? 0.55 + Math.sin(time * 9) * 0.1 : 0.05); from.set(Math.cos(a) * 2.5, Math.sin(i * 1.3) * 1.1 + 0.4, Math.sin(a) * 2.5)
      dummy.position.lerpVectors(from, end, t); dummy.rotation.set((1 - t) * a, (1 - t) * a, broken ? time * 3 : 0); dummy.scale.setScalar(kind === '.' && !broken ? 0.001 : built > 0 ? 1 : 0.001); dummy.updateMatrix(); swarm.setMatrixAt(i, dummy.matrix)
      swarm.setColorAt(i, new Color(broken ? '#e5484d' : COLORS[kind] ?? '#fff'))
    }
    swarm.instanceMatrix.needsUpdate = true; if (swarm.instanceColor) swarm.instanceColor.needsUpdate = true
  }

  const sun = new DirectionalLight('white', 2), sky = new HemisphereLight('white', '#c9d3ea', 1)
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.04; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); scene.add(sun, sun.target, sky)
  const toSun = new Vector3(0, 1, 0)
  let light: Texture | undefined, frame = 0, running = false, before = 0, x = X(0), eye = X(0), far = 1, move: { from: number, to: number, t: number, seconds: number, done: () => void } | undefined
  const timers = new Set<() => void>()

  function draw(dt: number) {
    const time = performance.now() / 1000, quiet = still()
    if (move) { move.t = Math.min(1, move.t + dt / move.seconds); x = move.from + (move.to - move.from) * smooth(move.t); if (move.t === 1) { const { done } = move; move = undefined; done() } }
    built = quiet ? target : built + Math.sign(target - built) * Math.min(Math.abs(target - built), dt * 0.55); glad = Math.max(0, glad - dt * 0.7); open += ((stage === 'app' && x > X(5) + 0.4 ? 1 : 0) - open) * (quiet ? 1 : 0.08)
    if (away > 0 && away < 1) away = Math.min(1, away + dt * 0.45)
    const lift = away ** 2 * 6.5
    work.position.set(x, 1.95 + (quiet ? 0 : Math.sin(time * 2) * (away === 1 ? 0.16 : 0.06)) + lift, 0); work.rotation.y = quiet ? 0 : Math.sin(time * 0.9) * 0.16; work.rotation.z = Math.sin(glad * 12) * glad * 0.12
    idea.visible = stage === 'idea'; page.visible = stage === 'page'; device.visible = swarm.visible = stage === 'app'; shell.visible = safe && stage === 'app'
    if (stage === 'app') pose(quiet ? 0 : time)
    idea.scale.setScalar(1 + (quiet ? 0 : Math.sin(time * 3) * 0.06))
    barrier.rotation.x = -open * 1.25; rocket.position.y = 0.5 + lift
    if (!quiet) {
      if (move) tread.offset.x -= dt * Math.sign(move.to - move.from) * 1.6
      arms.forEach((base, i) => { const here = base.parent === stations[busy], beat = time * (here ? 5 : 1.1) + i * 1.7; base.children[1]!.rotation.x = 0.35 + Math.sin(beat) * (here ? 0.3 : 0.08); (base.children[1] as Group).children[2]!.rotation.x = 0.9 + Math.cos(beat * 1.2) * (here ? 0.35 : 0.08) })
      people.forEach((one, i) => { one.position.y = -0.35 + Math.abs(Math.sin(time * (one.parent === stations[busy] ? 5 : 1.8) + i)) * 0.1 })
      turning.forEach((one) => { one.rotation.y += dt * (busy === 4 ? 3 : 0.5); one.rotation.x += dt * 0.2 })
    }
    eye += (x - eye) * (quiet || !dt ? 1 : 1 - Math.exp(-dt * 3.4))
    camera.position.set(eye + 1.6 * far, 4.6 * far + lift * 0.5, 12.4 * far); camera.lookAt(eye, 1.75 + lift * 0.72, 0)
    sun.position.set(eye, 0, 0).addScaledVector(toSun, 26); sun.target.position.set(eye, 0, 0)
    renderer!.render(scene, camera)
  }
  function tick(now: number) { const dt = Math.min(0.05, (now - before) / 1000); before = now; draw(dt); frame = running && !still() ? requestAnimationFrame(tick) : 0 }
  const wake = () => { if (!frame && running) { before = performance.now(); frame = requestAnimationFrame(tick) } }
  const rest = (seconds: number) => still() ? (draw(0), Promise.resolve()) : new Promise<void>((done) => { const id = setTimeout(end, seconds * 1000), end_ = end; function end() { clearTimeout(id); timers.delete(end_); done() } timers.add(end) })
  const tint = (color: string) => { signal.color.set(color); signal.emissive.set(color) }
  return {
    rest,
    begin(id: string) { screen = SCREENS[id]!.replaceAll('|', ''); stage = 'idea'; built = target = away = 0; fault = safe = false; x = eye = X(0); busy = 0; tint('#8fa3c7'); wake(); draw(0) },
    /** Rolls to a station, and wakes it up. */
    go(station: Station, seconds = 1.4) {
      busy = -1; const to = X(station)
      if (still()) { x = to; busy = station; draw(0); return Promise.resolve() }
      return new Promise<void>((done) => { move = { from: x, to, t: 0, seconds, done: () => { busy = station; done() } }; wake() })
    },
    write() { stage = 'page'; glad = 0.6; wake(); draw(0) },
    /** The agents assemble the app. `broken` leaves one fault in it. */
    async build(broken: boolean) { stage = 'app'; built = 0; target = 1; fault = broken; wake(); await rest(2.2) },
    async test() { tint('#8fa3c7'); wake(); await rest(0.9); tint(fault ? '#e5484d' : '#30a46c'); glad = fault ? 1 : 0.3; await rest(0.9); return !fault },
    async repair() { await rest(0.8); fault = false; glad = 0.5; await rest(0.6) },
    async protect() { await rest(0.8); safe = true; glad = 0.4; await rest(0.7) },
    async launch() { await rest(0.5); if (still()) { away = 1; draw(0); return } away = 0.001; wake(); await rest(1.9) },
    dress(night: boolean) {
      light?.dispose(); light = skyLight(renderer); scene.environment = light; scene.environmentIntensity = night ? 0.6 : 0.45
      white.color.set(night ? '#a9b5d6' : '#eef1f7'); ink.color.set(night ? '#46557c' : '#33415f')
      toSun.copy(sunDirection()); toSun.y = Math.max(0.6, toSun.y); toSun.z = Math.max(0.3, toSun.z); toSun.normalize(); sun.intensity = night ? 1 : 2
      if (!frame) draw(0)
    },
    size(width: number, height: number) { renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(width, height, false); camera.aspect = width / height; far = Math.max(1, 1.25 / camera.aspect); camera.updateProjectionMatrix(); if (!frame) draw(0) },
    run(value: boolean) { running = value; if (value) wake() },
    destroy() {
      running = false; cancelAnimationFrame(frame); move?.done(); timers.forEach((end) => end())
      scene.traverse((item) => { const { geometry, material } = item as Mesh; if ((item as Sprite).isSprite) (item as Sprite).material.map?.dispose(); geometry?.dispose?.(); (material as Material | undefined)?.dispose?.() })
      swarm.dispose(); tread.dispose(); light?.dispose(); renderer.dispose()
    },
  }
}
export type Factory = NonNullable<ReturnType<typeof createFactory>>
