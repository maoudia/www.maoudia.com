// The factory game: a belt brings a need to one of three stations. There the box bursts into cubes, they swirl, and build a product.
// The products stay on the floor, so the visitor sees what the choices made.
import { CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, Mesh, Object3D, MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, RepeatWrapping, Scene, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** What each need becomes, drawn with cubes. The order is the one of the jobs in jobs.ts. */
const PRODUCTS = [
  '.......|#######|#######|.......|#.#.#.#|.......|#######', // a payment card
  '#####..|#...##.|#.#.###|#.....#|#.###.#|#.....#|#######', // a document
  '.##.##.|#######|#######|#######|.#####.|..###..|...#...', // a heart
  '...#...|.##.##.|.#...#.|##.#.##|.#...#.|.##.##.|...#...', // a gear
  '###.###|###.###|.......|#.###.#|#.###.#|.......|###.###', // bricks
  '..#####|.#....#|#...#.#|#.....#|#....#.|#...#..|#####..', // a price tag
  '......#|......#|..#...#|..#.#.#|#.#.#.#|#.#.#.#|#.#.#.#', // a chart
  '...#...|...#...|..###..|#######|.#####.|.##.##.|##...##', // a star
].map((rows) => rows.split('|').flatMap((row, y) => [...row].flatMap((cell, x) => cell === '#' ? [new Vector3((x - 3) * 0.42, (3 - y) * 0.42, 0)] : [])))
const CUBES = 48

const LANES: Record<Level, number> = { hand: -5.4, boosted: 0, fusion: 5.4 }

export function createFactory(canvas: HTMLCanvasElement, still: () => boolean) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene(), camera = new PerspectiveCamera(34, 1, 0.1, 100)
  const paint = (color: string, roughness = 0.35) => new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.5, envMapIntensity: 0.5 })
  const orange = paint('#ff6a13'), blue = paint('#2f7cf6'), white = new MeshStandardMaterial({ roughness: 0.6 }), ink = new MeshStandardMaterial({ roughness: 0.5 }), box = paint('#ffd9b8', 0.6)
  const glass = new MeshPhysicalMaterial({ color: '#9cc4ff', roughness: 0.08, transparent: true, opacity: 0.5, clearcoat: 1 })
  const add = (to: Group | Scene, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => { const mesh = new Mesh(shape, material); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh }

  add(scene, new RoundedBoxGeometry(18, 0.8, 12, 5, 0.4), white, 0, -0.6, 0.1).castShadow = false
  // One texture for every belt: it slides.
  const strip = document.createElement('canvas'); strip.width = 8; strip.height = 64
  const pen = strip.getContext('2d')!; pen.fillStyle = '#33415f'; pen.fillRect(0, 0, 8, 64); pen.fillStyle = '#475777'; pen.fillRect(0, 0, 8, 10)
  const tread = new CanvasTexture(strip); tread.wrapS = tread.wrapT = RepeatWrapping; tread.repeat.set(1, 9)
  const belt = new MeshStandardMaterial({ map: tread, roughness: 0.8 })
  add(scene, new RoundedBoxGeometry(2, 0.35, 8.4, 3, 0.12), belt, 0, 0, 4.2)
  add(scene, new RoundedBoxGeometry(12.8, 0.35, 2, 3, 0.12), ink, 0, -0.02, 0.2)
  for (const x of Object.values(LANES)) add(scene, new RoundedBoxGeometry(2, 0.35, 5.6, 3, 0.12), belt, x, 0, -2.6)

  const stations = {} as Record<Level, Group>
  for (const level of LEVELS) {
    const g = stations[level] = new Group(); g.position.set(LANES[level], 0, -2.4); scene.add(g)
    for (const side of [-1, 1]) add(g, new CylinderGeometry(0.16, 0.2, 2.2, 20), white, side * 1.45, 0.9, 0)
    add(g, new RoundedBoxGeometry(3.7, 0.4, 1.7, 4, 0.18), level === 'hand' ? orange : level === 'fusion' ? blue : white, 0, 2.1, 0)
  }
  const mark = (g: Group) => { const m = new Group(); m.position.y = 3.75; g.add(m); return m }
  const hand = mark(stations.hand), boosted = mark(stations.boosted), fusion = mark(stations.fusion)
  const ring = new TorusGeometry(0.85, 0.27, 24, 80)
  add(hand, ring, orange)
  add(boosted, ring, blue, -0.45); add(boosted, ring, orange, 0.45).rotation.x = Math.PI / 2
  add(fusion, new TorusGeometry(1, 0.34, 24, 80), glass); add(fusion, new TorusGeometry(1, 0.1, 16, 80), orange)
  // Who works there.
  const people: Group[] = []
  const worker = (g: Group, x: number, agent: boolean) => { const one = new Group(); one.position.set(x, 0.35, 1.5); add(one, new CapsuleGeometry(0.3, 0.5, 8, 24), agent ? blue : orange, 0, 0.25, 0); if (!agent) add(one, new SphereGeometry(0.27, 24, 16), orange, 0, 1.02, 0); g.add(one); people.push(one) }
  worker(stations.hand, -1.65, false); worker(stations.hand, 1.65, false)
  worker(stations.boosted, -1.65, true); worker(stations.boosted, 1.65, false)
  for (const x of [-1.9, -1.4, 1.4, 1.9]) worker(stations.fusion, x, true)

  const cube = new RoundedBoxGeometry(0.4, 0.4, 0.4, 2, 0.07), cubePaint = paint('white', 0.4)
  const swarm = new InstancedMesh(cube, cubePaint, CUBES); swarm.instanceMatrix.setUsage(DynamicDrawUsage); swarm.castShadow = true; swarm.frustumCulled = false; swarm.visible = false; scene.add(swarm)
  const COLORS: Record<Level, string[]> = { hand: ['#ff6a13', '#ff8d47'], boosted: ['#ff6a13', '#2f7cf6'], fusion: ['#2f7cf6', '#69a2ff'] }
  const dummy = new Object3D(), start = new Vector3(), end = new Vector3(), mid = new Vector3(), smooth = (v: number) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c) }
  const shipped: InstancedMesh[] = []
  let job = -1, build: { t: number, seconds: number, x: number, good: boolean, done: () => void } | undefined
  /** The cubes at one moment: 0 is the box, 0.5 the swirl, 1 the product, or a heap when it went wrong. */
  function pose(t: number, good: boolean) {
    const shape = PRODUCTS[job % PRODUCTS.length]!
    for (let i = 0; i < CUBES; i++) {
      const a = i * 2.399, late = i / CUBES * 0.18
      start.set((i % 4 - 1.5) * 0.3, (Math.floor(i / 4) % 4 - 1.5) * 0.3, (Math.floor(i / 16) - 1) * 0.3)
      mid.set(Math.cos(a + t * 11) * (1.3 + (i % 5) * 0.2), Math.sin(i * 1.7 + t * 5) * 1.25, Math.sin(a + t * 11) * (1.3 + (i % 5) * 0.2))
      if (good) end.copy(shape[i % shape.length]!).setZ(i >= shape.length ? -0.4 : 0)
      else end.set(Math.cos(a) * (0.3 + (i % 9) * 0.17), -1.75 + (i % 3) * 0.18, Math.sin(a) * (0.3 + (i % 9) * 0.13))
      dummy.position.lerpVectors(start, mid, smooth(t * 3.2)).lerp(end, smooth((t - 0.56 - late) / 0.24))
      const loose = Math.sin(Math.PI * Math.min(1, t)) * 5 + (good ? 0 : smooth((t - 0.6) * 3) * i)
      dummy.rotation.set(loose * 0.6, loose, 0); dummy.scale.setScalar(good && i >= shape.length * 2 ? 0.001 : 1)
      dummy.updateMatrix(); swarm.setMatrixAt(i, dummy.matrix)
    }
    swarm.instanceMatrix.needsUpdate = true
  }
  function shade(level: Level, good: boolean) { for (let i = 0; i < CUBES; i++) swarm.setColorAt(i, new Color(good ? COLORS[level][i % 2] : i % 3 ? '#e5484d' : '#7a2a2d')); if (swarm.instanceColor) swarm.instanceColor.needsUpdate = true }
  /** Keeps the result on the floor, on both sides of the belt. */
  function keep() {
    const one = new InstancedMesh(cube, cubePaint, CUBES); one.instanceMatrix.copy(swarm.instanceMatrix); one.instanceColor = (swarm.instanceColor?.clone() ?? null) as typeof swarm.instanceColor
    const n = shipped.length, side = n % 2 ? 1 : -1
    one.scale.setScalar(0.52); one.position.set(side * (2.4 + Math.floor(n / 2) * 1.75), 0.55, 4.1); one.castShadow = true; one.frustumCulled = false
    shipped.push(one); scene.add(one); swarm.visible = false
  }

  const need = new Group(); add(need, new RoundedBoxGeometry(1.15, 1.15, 1.15, 5, 0.2), box); add(need, new RoundedBoxGeometry(1.19, 0.2, 1.19, 3, 0.05), orange); scene.add(need)

  const sun = new DirectionalLight('white', 2), sky = new HemisphereLight('white', '#c9d3ea', 1)
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.04; Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 })
  scene.add(sun, sky)
  let light: Texture | undefined, frame = 0, running = false, before = 0
  let path: CatmullRomCurve3 | undefined, along = 0, seconds = 1, arrived = () => {}, busy: Level | undefined
  const waiting = new Vector3(0, 0.76, 1.6)
  need.position.set(0, 0.76, 9)
  function send(points: Vector3[], time: number) {
    return new Promise<void>((done) => {
      arrived(); arrived = done
      if (still()) { path = undefined; need.position.copy(points.at(-1)!); arrived = () => {}; draw(0); return done() }
      path = new CatmullRomCurve3(points, false, 'centripetal'); along = 0; seconds = time; wake()
    })
  }
  function draw(dt: number) {
    const time = performance.now() / 1000
    if (path) {
      along = Math.min(1, along + dt / seconds)
      need.position.copy(path.getPointAt(along * along * (3 - 2 * along)))
      if (along === 1) { path = undefined; const done = arrived; arrived = () => {}; done() }
    }
    if (build) {
      build.t = Math.min(1, build.t + dt / build.seconds); pose(build.t, build.good)
      swarm.position.set(build.x, 2.5 + Math.sin(Math.PI * build.t) * 0.5, 1); swarm.rotation.y = build.good ? (1 - build.t) * 3 : 0
      if (build.t === 1) { const { done } = build; build = undefined; done() }
    }
    if (!still()) {
      shipped.forEach((one, i) => { one.rotation.y = Math.sin(time * 1.2 + i) * 0.35 })
      tread.offset.y -= dt * 0.5
      for (const [g, level] of [[hand, 'hand'], [boosted, 'boosted'], [fusion, 'fusion']] as const) g.rotation.y += dt * (busy === level ? 5 : 0.6)
      people.forEach((one, i) => { one.position.y = 0.35 + Math.abs(Math.sin(time * (one.parent === stations[busy ?? 'hand'] && busy ? 9 : 2) + i)) * 0.12 })
    }
    renderer!.render(scene, camera)
  }
  function tick(now: number) { const dt = Math.min(0.05, (now - before) / 1000); before = now; draw(dt); frame = running && !still() ? requestAnimationFrame(tick) : 0 }
  const wake = () => { if (!frame && running) { before = performance.now(); frame = requestAnimationFrame(tick) } }
  return {
    /** A new need waits at the crossing. */
    async bring() { busy = undefined; job++; swarm.visible = false; need.visible = true; need.position.set(0, 0.76, 9); await send([new Vector3(0, 0.76, 9), new Vector3(0, 0.76, 5), waiting], 1.1) },
    async route(level: Level, result: 'good' | 'slow' | 'fault') {
      const x = LANES[level], good = result !== 'fault'; busy = level
      await send([waiting, new Vector3(x * 0.15, 0.76, 0.4), new Vector3(x * 0.85, 0.76, 0.2), new Vector3(x, 1.1, 0.4), new Vector3(x, 2.5, 1)], 1.3)
      need.visible = false; swarm.visible = true; shade(level, good)
      await new Promise<void>((done) => {
        if (still()) { pose(1, good); return done() }
        build = { t: 0, seconds: result === 'slow' ? 3.6 : 2.2, x, good, done }; wake()
      })
      if (!still()) await new Promise((done) => setTimeout(done, 900))
      busy = undefined; keep(); draw(0)
    },
    /** Clears the floor for a new game. */
    clear() { job = -1; for (const one of shipped.splice(0)) { scene.remove(one); one.dispose() } },
    dress(night: boolean) {
      light?.dispose(); light = skyLight(renderer); scene.environment = light; scene.environmentIntensity = night ? 0.6 : 0.45
      white.color.set(night ? '#8f9cc0' : '#eef1f7'); ink.color.set(new Color(night ? '#46557c' : '#33415f'))
      const to = sunDirection(); to.y = Math.max(0.6, to.y); to.z = Math.max(0.3, to.z); sun.position.copy(to.normalize().multiplyScalar(26)); sun.intensity = night ? 1 : 2
      if (!frame) draw(0)
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(width, height, false)
      camera.aspect = width / height
      const far = Math.max(1, 1.9 / camera.aspect); camera.position.set(0, 7.4 * far, 14.6 * far); camera.lookAt(0, 1.15, 0); camera.updateProjectionMatrix()
      if (!frame) draw(0)
    },
    run(value: boolean) { running = value; if (value) wake() },
    destroy() { running = false; build?.done(); shipped.forEach((one) => one.dispose()); swarm.dispose(); cancelAnimationFrame(frame); scene.traverse((item) => { if (item instanceof Mesh) { item.geometry.dispose(); (item.material as Material).dispose() } }); tread.dispose(); light?.dispose(); renderer.dispose() },
  }
}
export type Factory = NonNullable<ReturnType<typeof createFactory>>
