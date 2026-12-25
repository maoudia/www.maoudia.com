// The brain of the Mind page: a cloud of points folded like a cortex, one tapered fibre per link, and signals that run along them.
// The neurons are HTML, so that logos and names stay sharp: this file only tells where they are.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Mesh, PerspectiveCamera, Points, QuadraticBezierCurve3, Scene, ShaderMaterial, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const ORANGE = 'vec3(1.0, 0.45, 0.12)', BLUE = 'vec3(0.25, 0.56, 1.0)'

/** One point of the surface for a direction: two hemispheres, their folds, a flat base. */
function cortex(x: number, y: number, z: number) {
  const fold = 1 - Math.abs(Math.sin(6.2 * x + 2.3 * Math.sin(3.4 * y + 1.7 * z)) * Math.cos(5.4 * y + 2.1 * Math.sin(4.1 * z + 1.3 * x)))
  const grow = 0.95 + 0.075 * fold
  const p = [x * BRAIN[0] * grow, y * BRAIN[1] * grow, z * BRAIN[2] * grow]
  p[2]! *= 1 - 0.2 * Math.max(0, -x)
  if (p[1]! < -0.4) p[1] = -0.4 + (p[1]! + 0.4) * 0.5
  const split = Math.max(0, 1 - Math.abs(p[2]!) / 0.13)
  if (y > -0.1) { p[1]! -= split * 0.17; p[0]! *= 1 - split * 0.05 }
  return { p, fold: fold * (1 - split * 0.8) }
}

export function createMind(canvas: HTMLCanvasElement, { neurons, synapses }: Mind, labels: HTMLElement[], still: () => boolean) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.1, 30), brain = new Group()
  scene.add(brain)

  const at: number[] = [], fold: number[] = [], N = 15000
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), turn = i * 2.399963, one = cortex(Math.cos(turn) * r, y, Math.sin(turn) * r)
    at.push(...one.p); fold.push(one.fold)
  }
  for (let i = 0; i < 2200; i++) { // Cerebellum, in fine stripes, then the stem.
    const y = 1 - 2 * (i + 0.5) / 2200, r = Math.sqrt(1 - y * y), turn = i * 2.399963, stripe = 0.5 + 0.5 * Math.sin(y * 38)
    at.push(0.98 + Math.cos(turn) * r * 0.46, -0.78 + y * 0.27, Math.sin(turn) * r * 0.58); fold.push(stripe)
  }
  for (let i = 0; i < 700; i++) { const t = i / 700, turn = i * 2.399963, w = 0.17 - 0.06 * t; at.push(0.46 + 0.16 * t + Math.cos(turn) * w, -0.6 - 0.75 * t, Math.sin(turn) * w); fold.push(0.45 * (1 - t)) }
  const skin = new BufferGeometry(), glow = new Float32Array(fold.length)
  skin.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); skin.setAttribute('fold', new BufferAttribute(new Float32Array(fold), 1)); skin.setAttribute('glow', new BufferAttribute(glow, 1))
  const shared = { time: { value: 0 }, size: { value: 1 }, awake: { value: 0 } }
  const skinPaint = new ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute float fold, glow; uniform float time, size, awake; varying vec3 vColor; varying float vAlpha;
      void main() {
        vec3 p = position; float breath = 1.0 + 0.008 * sin(time * 1.1); p *= breath * mix(1.35, 1.0, awake);
        vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view;
        float back = smoothstep(-8.6, -5.2, view.z), wave = smoothstep(0.12, 0.0, abs(position.x + 1.9 - mod(time * 0.45, 5.5)));
        vColor = mix(${ORANGE}, ${BLUE}, smoothstep(-0.25, 0.25, position.z)) + glow * 0.7 + wave * 0.25;
        vAlpha = (pow(fold, 2.2) * 0.42 + 0.05 + glow * 0.6 + wave * 0.22) * mix(0.3, 1.0, back) * awake;
        gl_PointSize = size * (0.55 + fold * 0.6 + glow * 1.3) / -view.z;
      }`,
    fragmentShader: `varying vec3 vColor; varying float vAlpha; void main() { float far = length(gl_PointCoord - 0.5); if (far > 0.5) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(0.5, 0.1, far)); }`,
  })
  brain.add(new Points(skin, skinPaint))

  const place = neurons.map((one) => new Vector3(...one.at))
  const STEPS = 28, SIDES = 5, each = (STEPS + 1) * (SIDES + 1)
  const fibres = synapses.map(([from, to], i) => {
    const a = place[from]!, b = place[to]!, bend = a.clone().add(b).multiplyScalar(0.5)
    bend.add(new Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 3.1)).multiplyScalar(a.distanceTo(b) * 0.2))
    const axon = to < neurons.length && neurons[to]!.kind === 'role', tube = new TubeGeometry(new QuadraticBezierCurve3(a, bend, b), STEPS, axon ? 0.017 : 0.0095, SIDES)
    const t = tube.getAttribute('uv'), info = new Float32Array(each * 3)
    for (let v = 0; v < each; v++) info.set([t.getX(v), (i * 0.618) % 1, neurons[to]!.lobe === 'agents' ? 1 : 0], v * 3)
    tube.setAttribute('info', new BufferAttribute(info, 3)); return tube
  })
  const web = mergeGeometries(fibres); fibres.forEach((one) => one.dispose())
  const on = new Float32Array(synapses.length * each); web.setAttribute('on', new BufferAttribute(on, 1))
  const webPaint = new ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute vec3 info; attribute float on; uniform float awake; varying vec3 vInfo; varying float vOn;
      void main() { vInfo = info; vOn = on; float t = info.x; vec3 p = position - normal * 0.007 * sin(t * 3.1416) * (1.0 - on * 0.7); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float time, awake; varying vec3 vInfo; varying float vOn;
      void main() {
        float run = fract(time * (0.22 + vOn * 0.4) + vInfo.y), head = smoothstep(0.16, 0.0, run * 1.2 - vInfo.x) * step(vInfo.x, run * 1.2);
        vec3 color = mix(${ORANGE}, ${BLUE}, vInfo.z);
        gl_FragColor = vec4(mix(color, vec3(1.0), head * 0.7), (0.1 + vOn * 0.5 + head * (0.25 + vOn * 0.75)) * awake);
      }`,
  })
  brain.add(new Mesh(web, webPaint))

  const power = new Float32Array(synapses.length), goal = new Float32Array(synapses.length)
  let frame = 0, visible = true, wide = 1, high = 1, turn = -0.42, tilt = 0.16, speedX = 0, held = false, startX = 0, startY = 0, last = 0, settled = false
  function light(lit: Set<number>) {
    synapses.forEach(([from, to], i) => { goal[i] = lit.has(from) && lit.has(to) ? 1 : 0 })
    const hot = [...lit].map((i) => place[i]!)
    for (let i = 0; i < glow.length; i++) { let best = 0; for (const p of hot) best = Math.max(best, Math.exp(-((at[i * 3]! - p.x) ** 2 + (at[i * 3 + 1]! - p.y) ** 2 + (at[i * 3 + 2]! - p.z) ** 2) / 0.05)); glow[i] = best }
    skin.getAttribute('glow').needsUpdate = true; settled = false; wake()
  }
  const spot = new Vector3()
  function tick(now: number) {
    const quiet = still(), step = Math.min(50, now - last); last = now
    shared.time.value = quiet ? 3 : now / 1000; shared.awake.value += (1 - shared.awake.value) * (quiet ? 1 : 0.045)
    if (!held && !quiet) { turn += step * 0.00007 + speedX; speedX *= 0.94 }
    brain.rotation.set(tilt, turn, 0)
    if (!settled) {
      settled = true
      for (let i = 0; i < power.length; i++) { const gap = goal[i]! - power[i]!; power[i] = quiet || Math.abs(gap) < 0.01 ? goal[i]! : power[i]! + gap * 0.09; if (power[i] !== goal[i]) settled = false; on.fill(power[i]!, i * each, (i + 1) * each) }
      web.getAttribute('on').needsUpdate = true
    }
    renderer!.render(scene, camera)
    place.forEach((p, i) => {
      spot.copy(p).applyEuler(brain.rotation); const near = (spot.z + 1.2) / 2.4; spot.project(camera)
      const label = labels[i]; if (!label) return
      label.style.transform = `translate(${((spot.x + 1) * wide / 2).toFixed(1)}px, ${((1 - spot.y) * high / 2).toFixed(1)}px) translate(-50%, -50%) scale(${(0.66 + near * 0.42).toFixed(3)})`
      label.style.zIndex = String(Math.round(near * 100)); label.style.setProperty('--near', Math.max(0.2, Math.min(1, near * 1.15)).toFixed(2))
    })
    frame = visible && !document.hidden && (!quiet || !settled) ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
  function layout() {
    const box = canvas.parentElement!; wide = box.clientWidth; high = box.clientHeight
    const scale = Math.min(devicePixelRatio, 2); renderer!.setPixelRatio(scale); renderer!.setSize(wide, high, false)
    camera.aspect = wide / high; camera.position.set(0, 0, Math.max(4.5, 5.9 / camera.aspect)); camera.updateProjectionMatrix()
    shared.size.value = high * scale * 0.031; wake()
  }
  const down = (event: PointerEvent) => { held = true; startX = event.clientX; startY = event.clientY; speedX = 0 }
  const move = (event: PointerEvent) => { if (!held) return; speedX = (event.clientX - startX) * 0.0022; turn += speedX * 2; tilt = Math.max(-0.6, Math.min(0.8, tilt + (event.clientY - startY) * 0.003)); startX = event.clientX; startY = event.clientY; wake() }
  const up = () => { held = false }
  const stage = canvas.parentElement!
  stage.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('visibilitychange', wake)
  const size = new ResizeObserver(layout); size.observe(stage)
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) wake() }); seen.observe(stage)
  return {
    light,
    destroy() {
      cancelAnimationFrame(frame); size.disconnect(); seen.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); stage.removeEventListener('pointerdown', down); document.removeEventListener('visibilitychange', wake)
      skin.dispose(); skinPaint.dispose(); web.dispose(); webPaint.dispose(); renderer.dispose()
    },
  }
}
