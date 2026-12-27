// The brain of the Mind page: a cloud of points folded like a cortex, one tapered fibre per link, and signals that run along them.
// The neurons are HTML, so that logos and names stay sharp: this file tells where they are, keeps the lit ones apart, and bends the fibres to follow.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LinearSRGBColorSpace,
  Mesh,
  NormalBlending,
  PerspectiveCamera,
  Points,
  QuadraticBezierCurve3,
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** From this zoom on, every neuron says its name. */
export const CLOSE = 1.9

/** One point of the surface for a direction: two hemispheres, their folds, a flat base. */
function cortex(x: number, y: number, z: number) {
  const fold =
    1 -
    Math.abs(
      Math.sin(6.2 * x + 2.3 * Math.sin(3.4 * y + 1.7 * z)) * Math.cos(5.4 * y + 2.1 * Math.sin(4.1 * z + 1.3 * x)),
    )
  const grow = 0.95 + 0.075 * fold
  const p = [x * BRAIN[0] * grow, y * BRAIN[1] * grow, z * BRAIN[2] * grow]
  p[2]! *= 1 - 0.2 * Math.max(0, -x)
  if (p[1]! < -0.4) p[1] = -0.4 + (p[1]! + 0.4) * 0.5
  const split = Math.max(0, 1 - Math.abs(p[2]!) / 0.13)
  if (y > -0.1) {
    p[1]! -= split * 0.17
    p[0]! *= 1 - split * 0.05
  }
  return { p, fold: fold * (1 - split * 0.8) }
}

export function createMind(
  canvas: HTMLCanvasElement,
  { neurons, synapses }: Mind,
  labels: HTMLElement[],
  still: () => boolean,
  onZoom: (zoom: number) => void,
) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 30)
  const brain = new Group()
  scene.add(brain)

  const at: number[] = []
  const fold: number[] = []
  const N = 15000
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N
    const r = Math.sqrt(1 - y * y)
    const turn = i * 2.399963
    const one = cortex(Math.cos(turn) * r, y, Math.sin(turn) * r)
    at.push(...one.p)
    fold.push(one.fold)
  }
  for (let i = 0; i < 2200; i++) {
    // Cerebellum, in fine stripes, then the stem.
    const y = 1 - (2 * (i + 0.5)) / 2200
    const r = Math.sqrt(1 - y * y)
    const turn = i * 2.399963
    const stripe = 0.5 + 0.5 * Math.sin(y * 38)
    at.push(0.98 + Math.cos(turn) * r * 0.46, -0.78 + y * 0.27, Math.sin(turn) * r * 0.58)
    fold.push(stripe)
  }
  for (let i = 0; i < 700; i++) {
    const t = i / 700
    const turn = i * 2.399963
    const w = 0.17 - 0.06 * t
    at.push(0.46 + 0.16 * t + Math.cos(turn) * w, -0.6 - 0.75 * t, Math.sin(turn) * w)
    fold.push(0.45 * (1 - t))
  }
  const skin = new BufferGeometry()
  const glow = new Float32Array(fold.length)
  skin.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  skin.setAttribute('fold', new BufferAttribute(new Float32Array(fold), 1))
  skin.setAttribute('glow', new BufferAttribute(glow, 1))
  // How far each neuron is pushed on the screen, in the units of the view at a distance of one.
  const shift = neurons.map(() => new Vector2())
  const shared = {
    time: { value: 0 },
    size: { value: 1 },
    awake: { value: 0 },
    shift: { value: shift },
    day: { value: 0 },
    focus: { value: 0 },
    person: { value: new Color() },
    agent: { value: new Color() },
  }
  const skinPaint = new ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `attribute float fold, glow; uniform float time, size, awake, day, focus; uniform vec3 person, agent; varying vec3 vColor; varying float vAlpha;
      void main() {
        vec3 p = position; float breath = 1.0 + 0.008 * sin(time * 1.1); p *= breath * mix(1.35, 1.0, awake);
        vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view;
        float back = smoothstep(-8.6, -5.2, view.z), wave = smoothstep(0.12, 0.0, abs(position.x + 1.9 - mod(time * 0.45, 5.5)));
        vec3 base = mix(person, agent, smoothstep(-0.25, 0.25, position.z));
        vColor = mix(base + glow * 0.7 + wave * 0.25, base * (0.92 - 0.35 * fold - 0.2 * glow), day);
        vAlpha = (pow(fold, 2.2) * 0.42 + 0.05 + glow * 0.6 + wave * 0.22) * mix(0.3, 1.0, back) * awake * (1.0 + day * 0.7) * (1.0 - focus * 0.5 * (1.0 - glow));
        gl_PointSize = size * (0.55 + fold * 0.6 + glow * 1.3) / -view.z;
      }`,
    fragmentShader: `varying vec3 vColor; varying float vAlpha; void main() { float far = length(gl_PointCoord - 0.5); if (far > 0.5) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(0.5, 0.1, far)); }`,
  })
  brain.add(new Points(skin, skinPaint))

  const place = neurons.map((one) => new Vector3(...one.at))
  const STEPS = 28
  const SIDES = 5
  const each = (STEPS + 1) * (SIDES + 1)
  const fibres = synapses.map(([from, to], i) => {
    const a = place[from]!
    const b = place[to]!
    const bend = a.clone().add(b).multiplyScalar(0.5)
    bend.add(new Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 3.1)).multiplyScalar(a.distanceTo(b) * 0.2))
    const axon = to < neurons.length && neurons[to]!.kind === 'role'
    const tube = new TubeGeometry(new QuadraticBezierCurve3(a, bend, b), STEPS, axon ? 0.017 : 0.0095, SIDES)
    const t = tube.getAttribute('uv')
    const info = new Float32Array(each * 3)
    const ends = new Float32Array(each * 2)
    for (let v = 0; v < each; v++)
      (info.set([t.getX(v), (i * 0.618) % 1, neurons[to]!.lobe === 'agents' ? 1 : 0], v * 3),
        ends.set([from, to], v * 2))
    tube.setAttribute('info', new BufferAttribute(info, 3))
    tube.setAttribute('ends', new BufferAttribute(ends, 2))
    return tube
  })
  const web = mergeGeometries(fibres)
  fibres.forEach((one) => one.dispose())
  const on = new Float32Array(synapses.length * each)
  web.setAttribute('on', new BufferAttribute(on, 1))
  const webPaint = new ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `attribute vec3 info; attribute vec2 ends; attribute float on; uniform vec2 shift[${neurons.length}]; uniform float awake; varying vec3 vInfo; varying float vOn;
      void main() { vInfo = info; vOn = on; float t = info.x; vec3 p = position - normal * 0.007 * sin(t * 3.1416) * (1.0 - on * 0.7); vec4 view = modelViewMatrix * vec4(p, 1.0); view.xy += mix(shift[int(ends.x + 0.5)], shift[int(ends.y + 0.5)], t) * -view.z; gl_Position = projectionMatrix * view; }`,
    fragmentShader: `uniform float time, awake, day, focus; uniform vec3 person, agent; varying vec3 vInfo; varying float vOn;
      void main() {
        float run = fract(time * (0.22 + vOn * 0.4) + vInfo.y), head = smoothstep(0.16, 0.0, run * 1.2 - vInfo.x) * step(vInfo.x, run * 1.2);
        vec3 color = mix(person, agent, vInfo.z);
        gl_FragColor = vec4(mix(color, mix(vec3(1.0), color * 0.5, day), head * 0.7), (0.1 + day * 0.12 + vOn * 0.5 + head * (0.25 + vOn * 0.75)) * awake * mix(1.0, vOn, focus));
      }`,
  })
  brain.add(new Mesh(web, webPaint))

  const power = new Float32Array(synapses.length)
  const goal = new Float32Array(synapses.length)
  let frame = 0
  let visible = true
  let wide = 1
  let high = 1
  let turn = -0.42
  let tilt = 0.16
  let speedX = 0
  let held = false
  let startX = 0
  let startY = 0
  let last = 0
  let settled = false
  let moved = 0
  let calm = false
  let stale = true
  let lit = new Set<number>()
  let hub: number | undefined
  let fit = 1
  let zoom = 1
  let zoomTo = 1
  let panX = 0
  let panY = 0
  let panToX = 0
  let panToY = 0
  const HALF = Math.tan((camera.fov * Math.PI) / 360)
  const push = neurons.map(() => [0, 0])
  const box = neurons.map(() => ({ x: 0, y: 0, wide: 0, high: 0, tall: 0, w: 0, h: 0, down: 0, scale: 1, near: 0 }))
  /** Lights some neurons. When a person chose them, the brain almost stops, so that they can read. */
  function light(chosen: Set<number>, slow: boolean, middle?: number) {
    lit = chosen
    calm = slow
    stale = true
    hub = middle
    synapses.forEach(([from, to], i) => {
      goal[i] = lit.has(from) && lit.has(to) ? 1 : 0
    })
    const hot = [...lit].map((i) => place[i]!)
    for (let i = 0; i < glow.length; i++) {
      let best = 0
      for (const p of hot)
        best = Math.max(
          best,
          Math.exp(-((at[i * 3]! - p.x) ** 2 + (at[i * 3 + 1]! - p.y) ** 2 + (at[i * 3 + 2]! - p.z) ** 2) / 0.05),
        )
      glow[i] = best
    }
    skin.getAttribute('glow').needsUpdate = true
    settled = false
    wake()
  }
  const spot = new Vector3()
  const seats = new Map<number, [number, number]>()
  /** What a person chose is a small graph to read: what links everything stands in the middle, the rest on two sides, in the order that crosses the fewest fibres. */
  function seat() {
    seats.clear()
    fit = 1
    if (!lit.size || wide < 2) return
    const all = [...lit]
    const heart = hub === undefined ? all.filter((i) => neurons[i]!.kind === 'role') : [hub]
    const sides = all.filter((i) => !heart.includes(i))
    const widest = (of: number[], key: 'wide' | 'high') => Math.max(0, ...of.map((i) => box[i]![key]))
    const linked = (i: number) => {
      const found = heart.flatMap((one, k) =>
        synapses.some(([a, b]) => (a === one && b === i) || (a === i && b === one)) ? [k] : [],
      )
      return found.length ? found.reduce((sum, k) => sum + k, 0) / found.length : heart.length / 2
    }
    const order = new Map(sides.map((i) => [i, linked(i)]))
    sides.sort(
      (a, b) =>
        order.get(a)! - order.get(b)! || LOBES.indexOf(neurons[a]!.lobe) - LOBES.indexOf(neurons[b]!.lobe) || a - b,
    )
    const edge = wide > 700 ? 44 : 4
    const top = head + 6
    const tall = high - top - (wide > 700 ? 34 : 10)
    const core = widest(heart, 'wide') + 24
    const side = (wide - 2 * edge - core) / 2
    const rowHigh = widest(sides, 'high') + 10
    const rows = Math.ceil(sides.length / 2)
    const columns = Math.max(
      1,
      Math.min(Math.floor(side / 40) || 1, Math.ceil(rows / Math.max(1, Math.floor(tall / (rowHigh * 0.72))))),
    )
    const lines = Math.ceil(rows / columns)
    fit = Math.max(
      0.62,
      Math.min(
        1,
        side / columns / (widest(sides, 'wide') + 8),
        tall / lines / rowHigh,
        tall / heart.length / (widest(heart, 'high') + 8),
      ),
    )
    heart.forEach((i, k) => seats.set(i, [wide / 2, top + (tall * (k + 0.5)) / heart.length]))
    sides.forEach((i, k) => {
      const left = k % 2 === 0
      const own = k >> 1
      const mine = left ? rows : sides.length - rows
      const line = Math.floor(own / columns)
      const column = own % columns
      const down = (line + 0.5) / Math.ceil(mine / columns)
      // One column bends like an arc around the middle. Several stay straight, to keep their distance.
      const bend = columns === 1 ? Math.max(0, side - box[i]!.wide * fit) * (0.12 + 1.5 * (down - 0.5) ** 2) : 0
      const x = columns === 1 ? edge + (box[i]!.wide * fit) / 2 + bend : edge + (side * (column + 0.5)) / columns
      seats.set(i, [left ? x : wide - x, top + tall * down - (box[i]!.tall * fit) / 2])
    })
  }
  /** Pushes the neurons to read away from each other, names included. */
  function spread(rounds: number) {
    const all = lit.size ? [...lit] : neurons.map((_, i) => i)
    const named = lit.size > 0 || zoomTo >= CLOSE
    const top = head
    push.forEach((one, i) => {
      const keep = all.includes(i) ? 0.94 : 0.8
      one[0]! *= keep
      one[1]! *= keep
    })
    // Sizes are read only when something changed: reading them in every frame is slow.
    if (stale)
      for (const i of all) {
        const label = labels[i]!
        const name = label.querySelector<HTMLElement>('.name')
        const one = box[i]!
        const tall = named && name?.offsetHeight ? name.offsetHeight + 3 : 0
        one.wide = Math.max(label.offsetWidth, tall ? name!.offsetWidth : 0)
        one.high = label.offsetHeight + tall
        one.tall = tall
      }
    if (stale) seat()
    stale = false
    if (seats.size) {
      const unit = (high * zoom) / (2 * HALF * far())
      for (const [i, [x, y]] of seats) {
        const one = box[i]!
        const p = push[i]!
        p[0] = wide / 2 + (x - wide / 2) * zoom - panX * unit - one.x
        p[1] = high / 2 + (y - high / 2) * zoom + panY * unit - one.y
      }
      return
    }
    for (const i of all) {
      const one = box[i]!
      one.w = one.wide * one.scale + 8
      one.h = one.high * one.scale + 8
      one.down = (one.tall * one.scale) / 2
    }
    for (let round = 0; round < rounds; round++) {
      for (let a = 0; a < all.length; a++)
        for (let b = a + 1; b < all.length; b++) {
          const i = all[a]!
          const j = all[b]!
          const one = box[i]!
          const two = box[j]!
          const p = push[i]!
          const q = push[j]!
          const dx = one.x + p[0]! - two.x - q[0]!
          const dy = one.y + p[1]! + one.down - two.y - q[1]! - two.down
          const overX = (one.w + two.w) / 2 - Math.abs(dx)
          const overY = (one.h + two.h) / 2 - Math.abs(dy)
          if (overX <= 0 || overY <= 0) continue
          const axis = overX < overY ? 0 : 1
          const by = (axis ? overY : overX) * 0.26 * ((axis ? dy : dx) < 0 ? -1 : 1)
          p[axis]! += by
          q[axis]! -= by
        }
      for (const i of all) {
        const one = box[i]!
        const p = push[i]!
        if (one.x < 0 || one.x > wide || one.y < 0 || one.y > high) continue
        p[0] = Math.min(wide - one.w / 2 - one.x, Math.max(one.w / 2 - one.x, p[0]!))
        p[1] = Math.min(high - one.h / 2 - one.down - one.y, Math.max(top + one.h / 2 - one.down - one.y, p[1]!))
      }
    }
  }
  const far = () => camera.position.z
  /** Zooms while the point under the pointer stays where it is. */
  function zoomAt(by: number, x = wide / 2, y = high / 2) {
    const next = Math.min(5, Math.max(1, zoomTo * by))
    const move = (1 / zoomTo - 1 / next) * HALF * far()
    const room = 1 - 1 / next
    panToX = Math.max(-2 * room, Math.min(2 * room, panToX + ((x / wide) * 2 - 1) * move * camera.aspect))
    panToY = Math.max(-1.3 * room, Math.min(1.3 * room, panToY + (1 - (y / high) * 2) * move))
    zoomTo = next
    stale = true
    onZoom(next)
    wake()
  }
  function tick(now: number) {
    const quiet = still()
    const step = Math.min(50, now - last)
    last = now
    /** The same speed at 30, 60 or 120 images a second: a phone that saves its battery draws 30. */
    const pace = (share: number) => (quiet ? 1 : 1 - (1 - share) ** (step / 16.7))
    shared.time.value = quiet ? 3 : now / 1000
    shared.awake.value += (1 - shared.awake.value) * pace(0.045)
    if (!held && !quiet) {
      turn += step * (calm || zoomTo > 1 ? 0.00001 : 0.00007) + (speedX * step) / 16.7
      speedX *= 0.94 ** (step / 16.7)
    }
    brain.rotation.set(tilt, turn, 0)
    const faded = lit.size ? 1 : 0
    shared.focus.value += (faded - shared.focus.value) * pace(0.08)
    if (!settled) {
      settled = true
      for (let i = 0; i < power.length; i++) {
        const gap = goal[i]! - power[i]!
        power[i] = quiet || Math.abs(gap) < 0.01 ? goal[i]! : power[i]! + gap * pace(0.09)
        if (power[i] !== goal[i]) settled = false
        on.fill(power[i]!, i * each, (i + 1) * each)
      }
      web.getAttribute('on').needsUpdate = true
    }
    const ease = pace(0.16)
    zoom += (zoomTo - zoom) * ease
    panX += (panToX - panX) * ease
    panY += (panToY - panY) * ease
    camera.zoom = zoom
    camera.position.x = panX
    camera.position.y = panY
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    place.forEach((p, i) => {
      const one = box[i]!
      spot.copy(p).applyEuler(brain.rotation)
      one.near = (spot.z + 1.2) / 2.4
      spot.project(camera)
      one.x = ((spot.x + 1) * wide) / 2
      one.y = ((1 - spot.y) * high) / 2
      one.scale = (lit.has(i) ? fit : 0.7 + one.near * 0.35) * Math.min(1.7, zoom ** 0.4)
    })
    spread(quiet ? 80 : 6)
    const unit = (2 * HALF) / (high * zoom)
    const slide = pace(0.14)
    labels.forEach((label, i) => {
      const { x, y, near, scale } = box[i]!
      const [dx, dy] = push[i]!
      const s = shift[i]!
      s.x += (dx! * unit - s.x) * slide
      s.y += (-dy! * unit - s.y) * slide
      label.style.transform = `translate(${(x + s.x / unit).toFixed(1)}px, ${(y - s.y / unit).toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`
      label.style.zIndex = String(Math.round(near * 100))
      label.style.setProperty('--near', Math.max(0.2, Math.min(1, near * 1.15)).toFixed(2))
    })
    renderer!.render(scene, camera)
    frame = visible && !document.hidden && (!quiet || !settled) ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  // What floats over the top of the brain: the parts to choose on a wide screen, the zoom on a phone.
  let head = 56
  function layout() {
    stale = true
    const box = canvas.parentElement!
    const parts = box.parentElement!.querySelector<HTMLElement>('.areas')!
    head = getComputedStyle(parts).position === 'absolute' ? parts.offsetHeight + 12 : 56
    wide = box.clientWidth
    high = box.clientHeight
    const scale = Math.min(devicePixelRatio, 2)
    renderer!.setPixelRatio(scale)
    renderer!.setSize(wide, high, false)
    camera.aspect = wide / high
    camera.position.set(0, 0, Math.max(4.5, 5.9 / camera.aspect))
    camera.updateProjectionMatrix()
    shared.size.value = high * scale * 0.031
    wake()
  }
  // One finger turns, two fingers zoom and move.
  const fingers = new Map<number, [number, number]>()
  const pinch = () => {
    const [a, b] = [...fingers.values()] as [[number, number], [number, number]]
    const at = stage.getBoundingClientRect()
    return { x: (a[0] + b[0]) / 2 - at.x, y: (a[1] + b[1]) / 2 - at.y, gap: Math.hypot(a[0] - b[0], a[1] - b[1]) }
  }
  const down = (event: PointerEvent) => {
    if ((event.target as Element).closest('.tools, .areas')) return
    if (!fingers.size) moved = 0
    fingers.set(event.pointerId, [event.clientX, event.clientY])
    held = true
    startX = event.clientX
    startY = event.clientY
    speedX = 0
  }
  const move = (event: PointerEvent) => {
    if (!fingers.has(event.pointerId)) return
    if (fingers.size === 2) {
      const old = pinch()
      fingers.set(event.pointerId, [event.clientX, event.clientY])
      const now = pinch()
      const unit = (2 * HALF * far()) / (high * zoomTo)
      if (zoomTo > 1) {
        panToX -= (now.x - old.x) * unit
        panToY += (now.y - old.y) * unit
      }
      moved = 99
      return zoomAt(now.gap / (old.gap || 1), now.x, now.y)
    }
    fingers.set(event.pointerId, [event.clientX, event.clientY])
    moved += Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY)
    speedX = ((event.clientX - startX) * 0.0022) / zoomTo
    turn += speedX * 2
    tilt = Math.max(-0.6, Math.min(0.8, tilt + ((event.clientY - startY) * 0.003) / zoomTo))
    startX = event.clientX
    startY = event.clientY
    wake()
  }
  const up = (event: PointerEvent) => {
    fingers.delete(event.pointerId)
    held = fingers.size > 0
    const [rest] = fingers.values()
    if (rest) [startX, startY] = rest
  }
  /** The end of a drag is not a choice. */
  const click = (event: MouseEvent) => {
    if (moved > 8 && event.detail) {
      event.stopPropagation()
      event.preventDefault()
    }
    moved = 0
  }
  // In the page the wheel scrolls, and zooms with Ctrl or a trackpad pinch. In full screen it always zooms.
  const wheel = (event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey && !stage.closest('[popover]')) return
    event.preventDefault()
    const at = stage.getBoundingClientRect()
    zoomAt(Math.exp(-event.deltaY * (event.ctrlKey ? 0.012 : 0.0025)), event.clientX - at.x, event.clientY - at.y)
  }
  const stage = canvas.parentElement!
  stage.addEventListener('pointerdown', down)
  stage.addEventListener('click', click, true)
  stage.addEventListener('wheel', wheel, { passive: false })
  addEventListener('pointermove', move)
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  document.addEventListener('visibilitychange', wake)
  const size = new ResizeObserver(layout)
  size.observe(stage)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (visible) wake()
  })
  seen.observe(stage)
  /** By day the brain is ink on paper, by night it is light. */
  function dress() {
    const day = !document.documentElement.classList.contains('dark')
    shared.day.value = Number(day)
    shared.person.value.setHex(Number.parseInt(cssHex('--person'), 16), LinearSRGBColorSpace)
    shared.agent.value.setHex(Number.parseInt(cssHex('--agent'), 16), LinearSRGBColorSpace)
    skinPaint.blending = webPaint.blending = day ? NormalBlending : AdditiveBlending
    skinPaint.needsUpdate = webPaint.needsUpdate = true
    wake()
  }
  dress()
  return {
    light,
    dress,
    /** From the buttons: towards the lit neurons, or the middle. */
    zoom(by: number) {
      const all = [...lit].map((i) => box[i]!)
      const mean = (of: 'x' | 'y') => (all.length ? all.reduce((sum, one) => sum + one[of], 0) / all.length : undefined)
      zoomAt(by, mean('x'), mean('y'))
    },
    /** From the keyboard, in radians. */
    spin(x: number, y: number) {
      turn += x
      tilt = Math.max(-0.6, Math.min(0.8, tilt + y))
      wake()
    },
    fit() {
      zoomTo = 1
      stale = true
      panToX = panToY = 0
      onZoom(1)
      wake()
    },
    destroy() {
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('click', click, true)
      stage.removeEventListener('wheel', wheel)
      document.removeEventListener('visibilitychange', wake)
      skin.dispose()
      skinPaint.dispose()
      web.dispose()
      webPaint.dispose()
      renderer.dispose()
    },
  }
}
