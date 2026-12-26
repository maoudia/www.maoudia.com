// The guide in 3D: the avatar of the owner, in clay, with a small blue agent that flies around. It looks, blinks, waves, thinks and talks.
import { CapsuleGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, Scene, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material, type Object3D } from 'three'

export type Mood = 'idle' | 'wave' | 'think' | 'talk'
const soft = (from: number, to: number, value: number) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t) }

/** A shell around the head that only comes out of the skin where `cover` says so: hair and beard without a hard edge. */
function shell(thick: number, cover: (x: number, y: number, z: number) => number) {
  const shape = new SphereGeometry(1, 160, 120), at = shape.getAttribute('position'), v = new Vector3()
  for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i); v.multiplyScalar(0.96 + (0.04 + thick) * cover(v.x, v.y, v.z)); at.setXYZ(i, v.x, v.y, v.z) }
  shape.computeVertexNormals(); return shape
}

export function createGuide(canvas: HTMLCanvasElement) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const scene = new Scene(), camera = new PerspectiveCamera(24, canvas.width / canvas.height, 0.1, 50); camera.position.set(0, 0.1, 12.2); camera.lookAt(0, -0.18, 0)
  renderer.setPixelRatio(1); renderer.setSize(canvas.width, canvas.height, false)
  const clay = (color: string, roughness = 0.6) => new MeshPhysicalMaterial({ color, roughness, sheen: 0.4, sheenRoughness: 0.6 })
  const skin = clay('#f5a05c'), shade = clay('#e58c48'), hair = clay('#2b1c18', 0.8), beard = clay('#a8602f', 0.9), shirt = clay('#262e3a', 0.75), ink = new MeshStandardMaterial({ color: '#2c1810', roughness: 0.25 }), white = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 })
  const orange = clay('#ff6a13', 0.3), blue = clay('#2f7cf6', 0.3), glass = new MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, depthWrite: false })
  const add = (to: Object3D, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => { const mesh = new Mesh(shape, material); mesh.position.set(x, y, z); to.add(mesh); return mesh }

  const body = new Group(); body.position.y = -2.35; scene.add(body)
  add(body, new CapsuleGeometry(1.02, 0.9, 12, 48), shirt, 0, -0.35, 0).scale.set(1.12, 1, 0.78)
  add(body, new CylinderGeometry(0.36, 0.42, 0.7, 32), shade, 0, 1.2, 0); add(body, new TorusGeometry(0.44, 0.11, 16, 48), shirt, 0, 1.0, 0.02).rotation.x = Math.PI / 2
  const arm = (side: number) => {
    const shoulder = new Group(); shoulder.position.set(side * 1.02, 0.42, 0.1); body.add(shoulder); add(shoulder, new CapsuleGeometry(0.27, 0.62, 8, 24), shirt, 0, -0.42, 0)
    const elbow = new Group(); elbow.position.y = -0.86; shoulder.add(elbow); add(elbow, new CapsuleGeometry(0.2, 0.6, 8, 24), skin, 0, -0.32, 0)
    const hand = new Group(); hand.position.y = -0.82; elbow.add(hand); add(hand, new SphereGeometry(0.26, 24, 18), skin); for (let i = 0; i < 4; i++) add(hand, new CapsuleGeometry(0.066, 0.2, 6, 12), skin, -0.18 + i * 0.12, -0.27, 0); const thumb = add(hand, new CapsuleGeometry(0.07, 0.16, 6, 12), skin, -side * 0.27, -0.06, 0.05); thumb.rotation.z = side * 0.9
    return { shoulder, elbow, hand }
  }
  const left = arm(-1), right = arm(1)

  const head = new Group(); head.position.y = 2.42; body.add(head)
  const round = new Group(); round.scale.set(1.0, 1.12, 0.96); head.add(round); add(round, new SphereGeometry(1, 64, 48), skin)
  add(round, shell(0.13, (x, y, z) => {
    // Short on the sides, thicker on top, with an uneven line above the forehead.
    const line = z > 0 ? 0.63 + 0.04 * Math.sin(x * 13 + 1) - Math.max(0, Math.abs(x) - 0.6) * 1.9 : 0.63 - soft(0, 0.45, -z) * 1.18
    return soft(line - 0.05, line + 0.05, y) * (0.42 + 0.58 * soft(0.45, 0.85, y))
  }), hair)
  add(round, shell(0.075, (x, y, z) => {
    const wide = Math.abs(x), line = -0.33 - 0.17 * soft(0.2, 0.5, wide) + soft(0.7, 0.97, wide) * 0.72
    const mouth = Math.hypot(x / 0.31, (y + 0.535) / 0.125)
    return (1 - soft(line - 0.05, line + 0.05, y)) * soft(-0.3, -0.05, z) * soft(0.85, 1.15, mouth)
  }), beard)
  for (const side of [-1, 1]) { add(head, new SphereGeometry(0.2, 24, 18), skin, side * 1.0, 0.0, 0).scale.set(0.6, 1.1, 0.8) }
  add(head, new SphereGeometry(0.15, 24, 18), shade, 0, -0.14, 1.0).scale.set(1, 0.8, 0.8)
  const mouth = new Group(); mouth.position.set(0, -0.56, 0.86); mouth.rotation.x = 0.3; head.add(mouth)
  add(mouth, new SphereGeometry(0.27, 32, 24), new MeshStandardMaterial({ color: '#5a1f16', roughness: 0.6 })).scale.set(1, 0.62, 0.3); add(mouth, new CapsuleGeometry(0.05, 0.3, 6, 16), white, 0, 0.085, 0.045).rotation.z = Math.PI / 2; add(mouth, new SphereGeometry(0.13, 20, 14), new MeshStandardMaterial({ color: '#ff5d73', roughness: 0.5 }), 0, -0.09, 0.035).scale.set(1.1, 0.5, 0.5)
  const eyes = [-1, 1].map((side) => { const eye = new Group(); eye.position.set(side * 0.38, 0.14, 0.93); head.add(eye); add(eye, new SphereGeometry(0.105, 24, 18), ink).scale.z = 0.55; add(eye, new SphereGeometry(0.033, 12, 10), white, 0.035, 0.04, 0.055); return eye })
  const brows = [-1, 1].map((side) => { const brow = add(head, new CapsuleGeometry(0.045, 0.26, 6, 14), hair, side * 0.4, 0.56, 0.97); brow.rotation.z = Math.PI / 2 - side * 0.14; return brow })
  for (const side of [-1, 1]) { add(head, new TorusGeometry(0.325, 0.058, 16, 56), side < 0 ? blue : orange, side * 0.39, 0.13, 1.06); add(head, new CylinderGeometry(0.31, 0.31, 0.02, 48), glass, side * 0.39, 0.13, 1.06).rotation.x = Math.PI / 2; const stem = add(head, new CapsuleGeometry(0.034, 0.95, 6, 12), ink, side * 0.88, 0.16, 0.55); stem.rotation.set(Math.PI / 2, 0, side * -0.3) }
  const bridge = add(head, new TorusGeometry(0.1, 0.04, 12, 24, Math.PI), ink, 0, 0.13, 1.08); bridge.scale.y = 0.6

  // The agent: a small light with a ring.
  const agent = new Group(); scene.add(agent); add(agent, new SphereGeometry(0.17, 24, 18), new MeshBasicMaterial({ color: '#5aa2ff', toneMapped: false })); const halo = add(agent, new TorusGeometry(0.29, 0.03, 12, 40), orange)
  const sun = new DirectionalLight('white', 2.4), sky = new HemisphereLight('white', '#e8c4a8', 1.7), rim = new DirectionalLight('#7fb0ff', 1.5); sun.position.set(-3, 5, 7); rim.position.set(5, 2, -3); scene.add(sun, sky, rim)

  const eye = { x: 0, y: 0 }, now = { x: 0, y: 0, wave: 0, think: 0, talk: 0 }
  let mood: Mood = 'idle', since = 0, frame = 0, running = false, before = 0, blink = 2, clock = 0
  function draw(dt: number) {
    clock += dt; const t = clock, k = 1 - Math.exp(-dt * 7), age = t - since
    if (mood === 'wave' && age > 3.2) mood = 'idle'
    for (const key of ['wave', 'think', 'talk'] as const) now[key] += ((mood === key ? 1 : 0) - now[key]) * k
    // Without a pointer to follow, it looks around by itself.
    const roam = mood === 'idle' ? Math.sin(t * 0.37) * Math.sin(t * 0.83) * 0.3 : 0
    now.x += (eye.x + roam - now.x) * k; now.y += (eye.y - now.y) * k
    body.position.y = -2.35 + Math.sin(t * 1.7) * 0.03 + Math.abs(Math.sin(age * 6)) * 0.16 * Math.max(0, 1 - age / 0.9) * (mood === 'wave' ? 1 : 0); body.rotation.y = now.x * 0.16; body.rotation.z = Math.sin(t * 0.9) * 0.014
    head.rotation.set(now.y * 0.3 - now.think * 0.2 + Math.sin(t * 7.3) * 0.03 * now.talk, now.x * 0.5 + now.think * 0.28, Math.sin(t * 0.7) * 0.03 + now.think * 0.13 - now.wave * 0.09 + Math.sin(t * 3.1) * 0.03 * now.talk)
    blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3.5
    const open = blink < 0.13 ? Math.abs(blink - 0.065) / 0.065 : 1
    eyes.forEach((one, i) => { one.scale.y = Math.max(0.08, open); one.position.set((i ? 1 : -1) * 0.38 + now.x * 0.075 + now.think * 0.05, 0.14 - now.y * 0.06 + now.think * 0.07, 0.93) }); brows.forEach((one, i) => { one.position.y = 0.56 + now.wave * 0.09 + now.think * (i ? 0.12 : 0.02) + Math.max(0, Math.sin(t * 2.3)) * 0.04 * now.talk })
    const said = Math.abs(Math.sin(t * 9.1) * 0.7 + Math.sin(t * 14.3) * 0.5); mouth.scale.set(1 - now.think * 0.45 - now.talk * said * 0.12, 1 - now.think * 0.6 - now.talk * 0.45 + now.talk * said * 0.75 + now.wave * 0.25, 1)
    // The arms: at rest, one up to say hello, one at the chin to think, both to explain.
    right.shoulder.rotation.set(-now.wave * 0.15 - now.talk * 0.4, 0, 0.16 + now.wave * 0.62 + now.talk * (0.16 + Math.sin(t * 2.6) * 0.07)); right.elbow.rotation.set(-now.talk * (0.9 + Math.sin(t * 3.4) * 0.22), 0, now.wave * (2.15 + Math.sin(t * 9) * 0.34)); right.hand.rotation.y = now.wave * Math.PI
    left.shoulder.rotation.set(-now.think * 0.75 - now.talk * 0.4, 0, -0.16 + now.think * 0.1 - now.talk * (0.16 + Math.sin(t * 2.2 + 1) * 0.07)); left.elbow.rotation.set(-now.think * 1.65 - now.talk * (0.9 + Math.sin(t * 3 + 2) * 0.22), 0, now.think * 0.75)
    const turn = t * (0.8 + now.think * 0), fast = now.think * Math.sin(t * 5) * 0.2; agent.position.set(Math.cos(turn) * 1.62, 1.25 + Math.sin(turn * 1.7) * 0.28 + fast, Math.sin(turn) * 1.5); agent.scale.setScalar(1 + now.think * (0.35 + Math.sin(t * 8) * 0.2)); halo.rotation.set(t * 1.6, t * 1.1, 0)
    renderer!.render(scene, camera)
  }
  // Thirty images a second are enough for a figure of this size.
  function tick(time: number) { frame = running ? requestAnimationFrame(tick) : 0; if (time - before < 30) return; const dt = Math.min(0.06, (time - before) / 1000); before = time; draw(dt) }
  draw(0.001)
  return {
    /** Where the pointer is, from -1 to 1. */
    watch(x: number, y: number) { eye.x = x; eye.y = y },
    act(next: Mood) { mood = next; since = clock },
    dress(night: boolean) { sun.intensity = night ? 1.6 : 2.4; sky.intensity = night ? 1.1 : 1.7; rim.intensity = night ? 3.5 : 1.5 },
    run(value: boolean) { running = value; if (value && !frame) { before = performance.now(); frame = requestAnimationFrame(tick) } else if (!value) { cancelAnimationFrame(frame); frame = 0 } },
    destroy() { running = false; cancelAnimationFrame(frame); scene.traverse((item) => { const { geometry, material } = item as Mesh; geometry?.dispose?.(); (material as Material | undefined)?.dispose?.() }); renderer.dispose() },
  }
}
export type Guide = NonNullable<ReturnType<typeof createGuide>>
