// The factory of the third game: a belt brings a need, and it goes to one of three stations.
import { CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, RepeatWrapping, Scene, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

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

  add(scene, new RoundedBoxGeometry(18, 0.8, 8.6, 5, 0.4), white, 0, -0.6, -1.6).castShadow = false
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

  const need = new Group(); add(need, new RoundedBoxGeometry(1.15, 1.15, 1.15, 5, 0.2), box); add(need, new RoundedBoxGeometry(1.19, 0.2, 1.19, 3, 0.05), orange); scene.add(need)
  const lamp = add(scene, new SphereGeometry(0.4, 24, 16), new MeshPhysicalMaterial({ roughness: 0.3 }), 0, -5, 0), lampPaint = lamp.material as MeshPhysicalMaterial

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
    if (!still()) {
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
    async bring() { busy = undefined; lamp.position.y = -5; need.visible = true; need.position.set(0, 0.76, 9); await send([new Vector3(0, 0.76, 9), new Vector3(0, 0.76, 5), waiting], 1.1) },
    async route(level: Level, good: boolean) {
      const x = LANES[level]; busy = level
      await send([waiting, new Vector3(x * 0.15, 0.76, 0.4), new Vector3(x * 0.85, 0.76, 0.2), new Vector3(x, 0.76, -0.9), new Vector3(x, 0.76, -2.4)], 1.5)
      await send([new Vector3(x, 0.76, -2.4), new Vector3(x, 0.76, -4.9)], 1)
      busy = undefined; lampPaint.color.set(good ? '#22b573' : '#e5484d'); lampPaint.emissive.set(good ? '#22b573' : '#e5484d'); lampPaint.emissiveIntensity = 0.4; lamp.position.set(x, 2, -4.9)
      if (still()) draw(0)
    },
    dress(night: boolean) {
      light?.dispose(); light = skyLight(renderer); scene.environment = light; scene.environmentIntensity = night ? 0.6 : 0.45
      white.color.set(night ? '#8f9cc0' : '#eef1f7'); ink.color.set(new Color(night ? '#46557c' : '#33415f'))
      const to = sunDirection(); to.y = Math.max(0.6, to.y); to.z = Math.max(0.3, to.z); sun.position.copy(to.normalize().multiplyScalar(26)); sun.intensity = night ? 1 : 2
      if (!frame) draw(0)
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(width, height, false)
      camera.aspect = width / height
      const far = Math.max(1, 1.9 / camera.aspect); camera.position.set(0, 7.6 * far, 13.4 * far); camera.lookAt(0, 1.3, -1.2); camera.updateProjectionMatrix()
      if (!frame) draw(0)
    },
    run(value: boolean) { running = value; if (value) wake() },
    destroy() { running = false; cancelAnimationFrame(frame); scene.traverse((item) => { if (item instanceof Mesh) { item.geometry.dispose(); (item.material as Material).dispose() } }); tread.dispose(); light?.dispose(); renderer.dispose() },
  }
}
export type Factory = NonNullable<ReturnType<typeof createFactory>>
