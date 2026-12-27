// The desk of the "Uses" page. One unit is about 20 cm. Every object can be touched, and the desk goes up.
import {
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PointLight,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** Fake but readable work on the two screens. */
function screen(width: number, height: number, paint: (pen: CanvasRenderingContext2D) => void) {
  const board = document.createElement('canvas')
  board.width = width
  board.height = height
  const pen = board.getContext('2d')!
  paint(pen)
  const map = new CanvasTexture(board)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return new MeshBasicMaterial({ map, toneMapped: false })
}
const editor = () =>
  screen(1024, 576, (pen) => {
    pen.fillStyle = '#0b1226'
    pen.fillRect(0, 0, 1024, 576)
    pen.fillStyle = '#121c38'
    pen.fillRect(0, 0, 210, 576)
    pen.fillRect(640, 0, 384, 576)
    pen.fillStyle = '#ff8d47'
    pen.beginPath()
    pen.arc(34, 34, 11, 0, 7)
    pen.fill()
    pen.fillStyle = '#4d8df7'
    pen.beginPath()
    pen.arc(50, 34, 11, 0, 7)
    pen.fill()
    const bar = (x: number, y: number, w: number, color: string) => {
      pen.fillStyle = color
      pen.beginPath()
      pen.roundRect(x, y, w, 13, 6.5)
      pen.fill()
    }
    for (let i = 0; i < 12; i++)
      bar(26 + (i % 3 ? 22 : 0), 76 + i * 38, [120, 96, 74, 110, 88][i % 5]!, i === 4 ? '#4d8df7' : '#2b3a63')
    for (let i = 0; i < 15; i++) {
      let x = 240 + [0, 28, 56, 56, 28][i % 5]!
      for (let j = 0; j < 2 + (i % 3); j++) {
        const w = 40 + ((i * 37 + j * 53) % 84)
        bar(x, 32 + i * 35, w, ['#4d8df7', '#c9d6f5', '#ff8d47', '#7fc8a9'][(i + j * 2) % 4]!)
        x += w + 12
      }
    }
    for (let i = 0; i < 5; i++) {
      const mine = i % 2 === 0
      pen.fillStyle = mine ? '#c2410c' : '#1d4ed8'
      pen.beginPath()
      pen.roundRect(mine ? 760 : 664, 32 + i * 104, 240, 80, 20)
      pen.fill()
      bar(mine ? 784 : 688, 56 + i * 104, 170, '#ffffffd0')
      bar(mine ? 784 : 688, 82 + i * 104, 110, '#ffffff90')
    }
  })
const terminal = () =>
  screen(640, 400, (pen) => {
    const sky = pen.createLinearGradient(0, 0, 640, 400)
    sky.addColorStop(0, '#1d4ed8')
    sky.addColorStop(1, '#ff7a2f')
    pen.fillStyle = sky
    pen.fillRect(0, 0, 640, 400)
    pen.fillStyle = '#0b1226ee'
    pen.beginPath()
    pen.roundRect(60, 50, 520, 300, 22)
    pen.fill()
    pen.font = '600 30px "Geist Mono", ui-monospace, monospace'
    pen.fillStyle = '#7fc8a9'
    pen.fillText('~ whoami', 92, 112)
    pen.fillStyle = '#ffffff'
    pen.fillText('moncef', 92, 156)
    pen.fillStyle = '#7fc8a9'
    pen.fillText('~ git push', 92, 214)
    pen.fillStyle = '#9db6ea'
    pen.fillText('all checks passed', 92, 258)
    pen.fillStyle = '#ff8d47'
    pen.fillRect(92, 282, 18, 32)
  })

export function createDesk(canvas: HTMLCanvasElement, still: () => boolean, pick: (id: string) => void) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  const flat = (color: string, roughness = 0.6, metalness = 0) =>
    new MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 0.6 })
  const wood = flat('#c98f5a', 0.55)
  const dark = flat('#2b3550', 0.5)
  const black = flat('#161d30', 0.45)
  const steel = flat('#c3cbd9', 0.32, 0.55)
  const white = flat('#f1f4fa', 0.5)
  const orange = flat('#ff6a13', 0.5)
  const blue = flat('#2f7cf6', 0.5)
  const rug = flat('#dbe4f4', 0.95)
  const clear = new MeshPhysicalMaterial({
    color: '#9fc6ff',
    roughness: 0.04,
    transparent: true,
    opacity: 0.46,
    clearcoat: 1,
    envMapIntensity: 1.4,
    depthWrite: false,
  })
  const add = (to: Object3D, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(shape, material)
    mesh.position.set(x, y, z)
    mesh.castShadow = material !== clear
    mesh.receiveShadow = true
    to.add(mesh)
    return mesh
  }
  const box = (w: number, h: number, d: number, r = 0.05) =>
    new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
  const things = new Map<string, Group>()
  const thing = (id: string, to: Object3D, x: number, y: number, z: number, turn = 0) => {
    const g = new Group()
    g.position.set(x, y, z)
    g.rotation.y = turn
    g.userData.id = id
    g.userData.y = y
    to.add(g)
    things.set(id, g)
    return g
  }

  add(scene, new CylinderGeometry(7.6, 7.6, 0.24, 96), rug, 0, -0.12, 0.6)
  // The desk: the top and everything on it move together, the feet stay.
  const top = new Group()
  scene.add(top)
  const table = thing('desk', top, 0, 0, 0)
  add(table, box(8.4, 0.18, 4, 0.09), wood, 0, -0.09, 0)
  add(table, box(0.42, 0.1, 0.14, 0.04), black, 2.9, -0.22, 1.86)
  // Each leg is a telescope: a fixed foot, a middle part that rises half way, and an inner part that always holds the top.
  const stages: { mesh: Mesh; inner: boolean }[] = []
  for (const x of [-3.3, 3.3]) {
    const foot = new Group()
    foot.userData.id = 'desk'
    scene.add(foot)
    add(foot, box(0.36, 0.14, 3.1, 0.07), dark, x, 0.07, 0)
    add(foot, box(0.36, 1.9, 0.36, 0.06), dark, x, 1.05, 0)
    stages.push(
      { mesh: add(foot, box(0.3, 1, 0.3, 0.05), steel, x, 1.6, 0), inner: false },
      { mesh: add(foot, box(0.23, 1, 0.23, 0.04), dark, x, 2, 0), inner: true },
    )
  }
  add(table, box(6.9, 0.12, 0.34, 0.04), dark, 0, -0.24, 0)

  const monitor = thing('monitor', top, 0, 0, -0.95)
  add(monitor, box(1.5, 0.07, 0.95, 0.03), steel, 0, 0.035, 0)
  add(monitor, box(0.18, 1.1, 0.12, 0.05), steel, 0, 0.55, -0.2)
  add(monitor, box(3.7, 2.15, 0.12, 0.05), black, 0, 1.75, 0)
  const glow = add(monitor, new BoxGeometry(3.54, 1.99, 0.01), editor(), 0, 1.75, 0.065)
  glow.castShadow = false
  const laptop = thing('laptop', top, -2.85, 0, -0.15, 0.42)
  add(laptop, box(1.55, 0.07, 1.1, 0.03), steel, 0, 0.05, 0)
  add(laptop, box(1.32, 0.012, 0.5, 0.004), black, 0, 0.09, -0.16)
  add(laptop, box(0.55, 0.01, 0.34, 0.004), white, 0, 0.088, 0.33)
  {
    const lid = new Group()
    lid.position.set(0, 0.08, -0.54)
    lid.rotation.x = -0.3
    laptop.add(lid)
    add(lid, box(1.55, 1.06, 0.045, 0.02), steel, 0, 0.53, 0)
    add(lid, new BoxGeometry(1.47, 0.95, 0.005), terminal(), 0, 0.54, 0.026)
  }
  const keyboard = thing('keyboard', top, 0, 0, 0.85)
  add(keyboard, box(2.3, 0.1, 0.78, 0.05), black, 0, 0.05, 0)
  const KEYS = 75
  const keys = new InstancedMesh(
    box(0.125, 0.05, 0.12, 0.02),
    new MeshStandardMaterial({ roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12 }),
    KEYS,
  )
  const at = new Object3D()
  const tone = new Color()
  const warm = new Color('#ff7a2f')
  const cold = new Color('#3b82f6')
  for (let i = 0; i < KEYS; i++) {
    at.position.set(-1.03 + (i % 15) * 0.147, 0.115, -0.29 + Math.floor(i / 15) * 0.145)
    at.updateMatrix()
    keys.setMatrixAt(i, at.matrix)
  }
  keyboard.add(keys)
  const glowKeys = (time: number) => {
    for (let i = 0; i < KEYS; i++)
      keys.setColorAt(
        i,
        tone.copy(warm).lerp(cold, 0.5 + 0.5 * Math.sin((i % 15) * 0.42 + Math.floor(i / 15) * 0.5 - time * 1.6)),
      )
    keys.instanceColor!.needsUpdate = true
  }
  const mouse = thing('mouse', top, 1.65, 0, 0.9, -0.25)
  {
    const body = add(mouse, new SphereGeometry(0.27, 32, 24), dark, 0, 0.2, 0)
    body.scale.set(0.75, 0.95, 1.3)
    body.rotation.z = -0.5
    add(mouse, new CylinderGeometry(0.045, 0.045, 0.05, 16), orange, 0.06, 0.38, -0.2).rotation.z = 1.1
  }

  const speakers = thing('speakers', top, 0, 0, 0)
  for (const side of [-1, 1]) {
    const x = side * 2.25
    const z = -1.15
    const tube = add(speakers, new CapsuleGeometry(0.19, 1.05, 10, 32), clear, x, 0.86, z)
    tube.renderOrder = 2
    for (let i = 0; i < 4; i++) {
      const cone = add(speakers, new CylinderGeometry(0.12, 0.09, 0.07, 24), white, x, 0.44 + i * 0.28, z + 0.04)
      cone.rotation.x = Math.PI / 2
    }
    add(speakers, new TorusGeometry(0.22, 0.035, 12, 32), steel, x, 0.08, z).rotation.x = Math.PI / 2
  }
  {
    const dome = new LatheGeometry(
      [
        [0, 1.05],
        [0.2, 1.03],
        [0.42, 0.9],
        [0.55, 0.66],
        [0.6, 0.36],
        [0.56, 0.1],
        [0.5, 0],
      ].map(([x, y]) => new Vector2(x, y)),
      48,
    )
    const sub = add(speakers, dome, clear, 3.3, 0, -1.05)
    sub.renderOrder = 2
    for (let i = 0; i < 4; i++)
      add(speakers, new TorusGeometry(0.42 - i * 0.05, 0.05, 12, 40), white, 3.3, 0.1 + i * 0.12, -1.05).rotation.x =
        Math.PI / 2
    add(speakers, new CylinderGeometry(0.2, 0.34, 0.24, 32), blue, 3.3, 0.6, -1.05)
  }

  const stand = thing('stand', top, 2.75, 0, 0.1)
  add(stand, new CylinderGeometry(0.4, 0.42, 0.06, 40), black, 0, 0.03, 0)
  add(stand, new CylinderGeometry(0.04, 0.04, 1.4, 16), steel, 0, 0.72, 0)
  add(stand, box(0.95, 0.07, 0.16, 0.03), black, 0, 1.42, 0)
  const cans = (id: string, x: number, colour: Material, accent: Material, mic: boolean) => {
    const g = thing(id, top, 2.75 + x, 0, 0.1)
    g.rotation.y = Math.PI / 2
    const arc = add(g, new TorusGeometry(0.34, 0.045, 14, 40, Math.PI), colour, 0, 1.14, 0)
    arc.scale.y = 1.05
    for (const side of [-1, 1]) {
      const ear = add(g, new CylinderGeometry(0.17, 0.17, 0.12, 32), colour, side * 0.32, 1.04, 0)
      ear.rotation.z = Math.PI / 2
      add(g, new TorusGeometry(0.13, 0.055, 12, 32), accent, side * 0.25, 1.04, 0).rotation.y = Math.PI / 2
    }
    if (mic) {
      const arm = add(g, new CapsuleGeometry(0.022, 0.34, 6, 12), accent, 0.33, 0.84, 0.16)
      arm.rotation.x = -0.9
      add(g, new SphereGeometry(0.05, 16, 12), accent, 0.33, 0.72, 0.31)
    }
  }
  cans('headphones', -0.28, black, orange, false)
  cans('headset', 0.28, white, blue, true)

  const phone = thing('phone', top, 2.35, 0, 1.35, -0.3)
  add(phone, box(0.38, 0.045, 0.79, 0.02), black, 0, 0.025, 0)
  add(phone, box(0.34, 0.01, 0.73, 0.004), blue, 0, 0.05, 0)
  const reader = thing('reader', top, 3.35, 0, 1.15, 0.18)
  add(reader, box(0.6, 0.05, 0.86, 0.02), black, 0, 0.03, 0)
  add(reader, box(0.48, 0.01, 0.64, 0.004), white, 0, 0.058, -0.05)
  for (let i = 0; i < 6; i++)
    add(reader, box(0.36 - (i % 3) * 0.05, 0.006, 0.03, 0.002), dark, -0.01, 0.067, -0.3 + i * 0.09)
  const hub = thing('hub', top, -1.65, 0, 0.35, 0.3)
  add(hub, box(0.56, 0.08, 0.2, 0.03), steel, 0, 0.045, 0)
  for (let i = 0; i < 3; i++) add(hub, box(0.09, 0.03, 0.02, 0.005), black, -0.16 + i * 0.15, 0.045, 0.1)
  const router = thing('router', top, -3.55, 0, -1.4)
  add(router, new CylinderGeometry(0.27, 0.27, 0.34, 48), white, 0, 0.17, 0)
  const ring = add(
    router,
    new TorusGeometry(0.272, 0.016, 10, 48),
    new MeshBasicMaterial({ color: '#5fb0ff', toneMapped: false }),
    0,
    0.17,
    0,
  )
  ring.rotation.x = Math.PI / 2

  const chair = thing('chair', scene, 1.5, 0, 3.7, 0.5)
  {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const arm = add(chair, box(0.16, 0.12, 1.05, 0.05), black, Math.sin(a) * 0.52, 0.24, Math.cos(a) * 0.52)
      arm.rotation.y = a
      add(chair, new SphereGeometry(0.13, 16, 12), dark, Math.sin(a) * 1, 0.13, Math.cos(a) * 1)
    }
    add(chair, new CylinderGeometry(0.1, 0.13, 1, 20), steel, 0, 0.75, 0)
    add(chair, box(2, 0.42, 1.9, 0.2), dark, 0, 1.42, 0)
    add(chair, box(1.1, 0.12, 1.5, 0.05), orange, 0, 1.6, 0.02)
    const back = new Group()
    back.position.set(0, 1.55, 0.86)
    back.rotation.x = 0.16
    chair.add(back)
    add(back, box(1.8, 3.1, 0.38, 0.19), dark, 0, 1.55, 0)
    add(back, box(0.9, 2.5, 0.12, 0.05), orange, 0, 1.5, 0.17)
    add(back, box(0.9, 0.44, 0.2, 0.1), black, 0, 2.55, -0.2)
    for (const side of [-1, 1]) {
      add(chair, box(0.14, 0.75, 0.2, 0.05), black, side * 1.05, 1.85, 0.05)
      add(chair, box(0.32, 0.12, 1.05, 0.06), black, side * 1.05, 2.25, -0.05)
    }
  }
  const bag = thing('bag', scene, -4.75, 0, 1.7, 0.55)
  {
    add(bag, box(1.45, 2.2, 0.75, 0.3), dark, 0, 1.12, 0)
    add(bag, box(1.15, 0.95, 0.24, 0.12), black, 0, 0.72, 0.42)
    add(bag, box(0.95, 0.07, 0.05, 0.02), orange, 0, 1.36, 0.4)
    add(bag, new TorusGeometry(0.2, 0.045, 12, 24, Math.PI), black, 0, 2.2, 0)
  }

  const sun = new DirectionalLight('white', 2)
  const sky = new HemisphereLight('white', '#c9d3ea', 1)
  const lamp = new PointLight('#7fb0ff', 0, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 5
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 })
  scene.add(sun, sun.target, sky)
  lamp.position.set(0, 1.7, 0.7)
  top.add(lamp)

  let light: Texture | undefined
  let frame = 0
  let running = false
  let before = 0
  let up = 0
  let goal = 0
  let yaw = -0.32
  let aim = -0.32
  let far = 1
  let chosen = ''
  let since = 0
  let over = ''
  const ray = new Raycaster()
  const spot = new Vector2()
  const eye = new Vector3()
  function draw(dt: number) {
    const time = performance.now() / 1000
    const quiet = still()
    up = quiet ? goal : up + (goal - up) * (1 - Math.exp(-dt * 2.6))
    yaw = quiet ? aim : yaw + (aim - yaw) * (1 - Math.exp(-dt * 7))
    top.position.y = 2.95 + up * 1.75
    stages.forEach(({ mesh, inner }) => {
      const low = 1.1
      const high = inner ? top.position.y - 0.2 : 2.05 + up * 0.95
      mesh.scale.y = high - low
      mesh.position.y = (high + low) / 2
    })
    chair.position.set(1.5 + up * 2.6, 0, 3.7 - up * 0.2)
    chair.rotation.y = 0.5 + up * 0.8
    things.forEach((g, id) => {
      const hot = id === chosen
      const age = time - since
      const jump = hot && !quiet && age < 0.9 ? Math.abs(Math.sin(age * 7)) * 0.3 * (1 - age / 0.9) : 0
      if (id !== 'desk')
        g.position.y =
          g.userData.y + jump + (hot && !quiet ? 0.1 + Math.sin(time * 2.4) * 0.04 : hot ? 0.1 : id === over ? 0.05 : 0)
    })
    glowKeys(quiet ? 0 : time)
    eye.set(Math.sin(yaw) * 14.5 * far, 8.6 * far + up * 0.8, Math.cos(yaw) * 14.5 * far)
    camera.position.copy(eye)
    camera.lookAt(0, 2.75 + up * 0.7, 0.35)
    renderer!.render(scene, camera)
  }
  function tick(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    draw(dt)
    frame = running && !still() ? requestAnimationFrame(tick) : 0
  }
  const refresh = () => {
    if (still() || !running) draw(0)
    else if (!frame) {
      before = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const find = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    spot.set(((event.clientX - rect.x) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.y) / rect.height) * 2)
    ray.setFromCamera(spot, camera)
    let item: Object3D | null = ray.intersectObjects(scene.children, true)[0]?.object ?? null
    while (item && !item.userData.id) item = item.parent
    return (item?.userData.id ?? '') as string
  }
  let hold: { x: number; yaw: number; moved: boolean } | undefined
  const down = (event: PointerEvent) => {
    hold = { x: event.clientX, yaw: aim, moved: false }
    canvas.setPointerCapture(event.pointerId)
  }
  const move = (event: PointerEvent) => {
    if (hold) {
      const far = event.clientX - hold.x
      if (Math.abs(far) > 6) hold.moved = true
      if (hold.moved) {
        aim = Math.min(1.15, Math.max(-1.15, hold.yaw - far * 0.006))
        refresh()
      }
      return
    }
    const id = find(event)
    if (id !== over) {
      over = id
      canvas.style.cursor = id ? 'pointer' : 'grab'
      refresh()
    }
  }
  const lift = (event: PointerEvent) => {
    if (hold && !hold.moved && event.type === 'pointerup') {
      const id = find(event)
      if (id) pick(id)
    }
    hold = undefined
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', lift)
  canvas.addEventListener('pointercancel', lift)
  return {
    choose(id: string) {
      chosen = id
      since = performance.now() / 1000
      refresh()
    },
    stand(value: boolean) {
      goal = value ? 1 : 0
      refresh()
    },
    turn(step: number) {
      aim = Math.min(1.15, Math.max(-1.15, aim + step))
      refresh()
    },
    dress(night: boolean) {
      light?.dispose()
      light = skyLight(renderer)
      scene.environment = light
      scene.environmentIntensity = night ? 0.45 : 0.55
      rug.color.set(night ? '#3b4a72' : '#dbe4f4')
      sky.intensity = night ? 0.45 : 1
      lamp.intensity = night ? 14 : 0
      const at = sunDirection()
      at.y = Math.max(0.55, at.y)
      at.z = Math.max(0.35, at.z)
      sun.position.copy(at.normalize()).multiplyScalar(20)
      sun.intensity = night ? 0.7 : 2
      refresh()
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      far = Math.max(1, 1.62 / camera.aspect)
      camera.updateProjectionMatrix()
      refresh()
    },
    run(value: boolean) {
      running = value
      if (value) refresh()
      else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    },
    destroy() {
      running = false
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', lift)
      canvas.removeEventListener('pointercancel', lift)
      scene.traverse((item) => {
        const { geometry, material } = item as Mesh
        geometry?.dispose?.()
        ;(material as MeshBasicMaterial | undefined)?.map?.dispose()
        ;(material as Material | undefined)?.dispose?.()
      })
      keys.dispose()
      light?.dispose()
      renderer.dispose()
    },
  }
}
export type Desk = NonNullable<ReturnType<typeof createDesk>>
