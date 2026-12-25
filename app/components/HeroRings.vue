<script setup lang="ts">
// The rings show the three ways to work: one ring, two linked rings, or a person's core inside an agent's ring.
// The person is solid, the agent is glass. The glass bends the real headline of the page,
// which is copied into the scene. Without WebGL, the plain headline stays.
import { CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3, type Texture } from 'three'

const emit = defineEmits<{ ready: [boolean] }>()
const { look, still } = useLook()
const level = useLevel()
const canvas = useTemplateRef('canvas')
let gone = false
let cleanup = () => {}

onMounted(async () => {
  const el = canvas.value!, host = el.parentElement!
  await document.fonts.ready
  if (gone) return
  const renderer = createRenderer(el)
  if (!renderer) return
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 1, 100), rings = new Group()
  // One unit is 100 CSS pixels, so the copy of the headline falls exactly on the page.
  const page = document.createElement('canvas'), paint = page.getContext('2d')!
  const texture = new CanvasTexture(page); texture.colorSpace = SRGBColorSpace; texture.generateMipmaps = false
  const plane = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texture }))
  const glass = new MeshPhysicalMaterial({ transmission: 1, ior: 1.32, metalness: 0, attenuationColor: new Color('#4f93ff') })
  const solid = new MeshPhysicalMaterial({ color: '#ff5a00', emissive: '#ff5a00', emissiveIntensity: 0, envMapIntensity: 0.28, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.12 })
  const shape = new TorusGeometry(1, 0.36, 64, 160)
  // The same ring, thin: in the fusion, the person is the core of the glass.
  shape.morphAttributes.position = [new TorusGeometry(1, 0.085, 64, 160).getAttribute('position')]; shape.morphAttributes.normal = [shape.getAttribute('normal')]
  const agent = new Mesh(shape, glass), person = new Mesh(shape, solid)
  const bead = new SphereGeometry(0.1, 24, 16), steel = new MeshPhysicalMaterial({ color: '#2f7cf6', roughness: 0.2, clearcoat: 0.6, envMapIntensity: 0.5 })
  const beads = new Group(); beads.add(...Array.from({ length: 7 }, () => new Mesh(bead, steel)))
  const tilt = new Group(); tilt.add(agent, person, beads); rings.add(tilt)
  const key = new DirectionalLight('white', 2.1), fill = new HemisphereLight('white', '#c98a6a', 0.55)
  scene.add(plane, rings, key, fill)
  let light: Texture | undefined

  let width = 0, height = 0, frame = 0, visible = true, from = 0
  const spin = new Vector2(0, 0), lean = new Vector2(0, 0), pointer = new Vector2(0, 0)
  let held = false, compiled = false, tint = 4

  function drawPage() {
    const scale = Math.min(devicePixelRatio, 2), box = el.getBoundingClientRect(), css = getComputedStyle(document.documentElement)
    page.width = width * scale; page.height = height * scale
    paint.setTransform(scale, 0, 0, scale, 0, 0)
    paint.fillStyle = css.getPropertyValue('--ground'); paint.fillRect(0, 0, width, height)
    const [sx, sy, vmax] = [Number(css.getPropertyValue('--sx')), Number(css.getPropertyValue('--sy')), Math.max(innerWidth, innerHeight)]
    const flat = look.value.material === 'soft' ? 0.12 : look.value.material === 'matte' ? 0 : 0.85
    // The same three lights as .sky in main.css.
    for (const [name, x, y] of [['--sky-a', innerWidth / 2 + sx * innerWidth * 0.38, vmax * 0.03 + (1 + sy) * innerHeight * 0.3], ['--sky-b', innerWidth - vmax * 0.09, innerHeight * 0.08 + vmax * 0.35], ['--sky-c', vmax * 0.11, innerHeight - vmax * 0.05]] as const) {
      const glow = paint.createRadialGradient(x, y, 0, x, y, vmax * 0.35), color = css.getPropertyValue(name).trim()
      glow.addColorStop(0, color); glow.addColorStop(1, color.replace(')', ' / 0)'))
      paint.globalAlpha = flat; paint.fillStyle = glow; paint.fillRect(0, 0, width, height)
    }
    paint.globalAlpha = 1
    const words = document.createTreeWalker(host.querySelector('h1')!, NodeFilter.SHOW_TEXT)
    for (let node = words.nextNode(); node; node = words.nextNode()) {
      const style = getComputedStyle(node.parentElement!)
      paint.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      paint.letterSpacing = style.letterSpacing
      paint.fillStyle = style.getPropertyValue('--ink') || style.color
      for (const word of node.textContent!.matchAll(/\S+/g)) {
        const range = document.createRange(); range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length)
        const rect = range.getBoundingClientRect(), size = paint.measureText(word[0])
        paint.fillText(word[0], rect.x - box.x, rect.y - box.y + (rect.height - size.fontBoundingBoxAscent - size.fontBoundingBoxDescent) / 2 + size.fontBoundingBoxAscent)
      }
    }
    texture.dispose(); texture.needsUpdate = true
  }
  function dress() {
    const { material, depth, round } = look.value
    light?.dispose(); light = skyLight(renderer!); scene.environment = light
    const clear = material === 'glass'
    glass.transmission = clear ? 1 : 0
    glass.color.set(clear ? 'white' : '#3b82f6')
    glass.roughness = clear ? 0.02 : material === 'soft' ? 0.62 : 0.95
    glass.thickness = 0.4 + depth * 1.3; tint = 4.6 - depth * 1.6; glass.dispersion = clear ? 3 + depth * 5 : 0
    solid.roughness = clear ? 0.24 : material === 'soft' ? 0.6 : 0.95
    solid.clearcoat = clear ? 0.6 : 0
    scene.environmentIntensity = clear ? 1.1 : 0.8
    key.position.copy(sunDirection().multiplyScalar(10))
    // The round dial squeezes the rings into links.
    tilt.scale.set(1.18 - round * 0.18, 1, 1)
    glass.needsUpdate = true
    drawPage(); draw()
  }
  function layout() {
    width = host.clientWidth; height = host.clientHeight
    renderer!.setPixelRatio(Math.min(devicePixelRatio, width < 640 ? 1.5 : 2)); renderer!.setSize(width, height, false)
    const far = height / 100 / 2 / Math.tan(camera.fov * Math.PI / 360)
    camera.aspect = width / height; camera.position.z = far; camera.far = far + 5; camera.updateProjectionMatrix()
    // Behind the rings, and scaled so that it still matches the page.
    const back = 1.6
    plane.position.z = -back; plane.scale.set(width / 100 * (far + back) / far, height / 100 * (far + back) / far, 1)
    const wide = width >= 1024, size = wide ? Math.min(1.6, width / 1000) : Math.min(1.1, width / 600)
    rings.scale.setScalar(size)
    // On small screens the rings take the gap between the text and the desk.
    const top = host.getBoundingClientRect().y, [words, desk] = [...host.querySelectorAll(':scope > div')].map((item) => item.getBoundingClientRect())
    const middle = (words!.bottom + desk!.top) / 2 - top
    rings.position.set(wide ? width / 100 * 0.28 : 0, wide ? height / 100 * 0.115 : (height / 2 - middle) / 100, 0)
    drawPage(); draw()
  }
  function draw() { if (compiled) renderer!.render(scene, camera) }
  const turned = new Quaternion(), up = new Vector3(0, 1, 0), right = new Vector3(1, 0, 0)
  agent.position.x = -0.52; person.position.x = 0.52; person.rotation.x = Math.PI / 2
  tilt.rotation.set(0.5, -0.5, 0.35)
  // How much of each level is on screen. It slides from one to the next.
  const mix = LEVELS.map((name) => Number(name === level.value))
  function tick(now: number) {
    from ||= now
    const quiet = still(), energy = quiet ? 0 : look.value.energy
    // They arrive from both sides and link.
    const t = quiet ? 1 : Math.min(1, (now - from) / 1500), open = (1 - t) ** 4 * 7
    const pace = quiet ? 1 : 0.075
    LEVELS.forEach((name, i) => { mix[i]! += (Number(name === level.value) - mix[i]!) * pace })
    const [alone, , fused] = mix as [number, number, number], apart = 0.52 * (1 - fused)
    agent.position.x = -apart * (1 - alone) - open - alone * 1.6; agent.scale.setScalar(Math.max(0.001, 1 - alone)); agent.visible = alone < 0.99
    person.position.x = apart * (1 - alone) + open; person.rotation.x = Math.PI / 2 * (1 - fused) + open * 0.8; person.morphTargetInfluences![0] = fused
    // Clear glass and a lit core, or blue over orange turns brown.
    solid.emissiveIntensity = fused * 0.9; glass.attenuationDistance = tint * (1 + fused * 5)
    beads.visible = fused > 0.02
    beads.children.forEach((one, i) => { const a = i / 7 * Math.PI * 2 + now / 1400 * (quiet ? 0 : 0.3 + energy), b = a * 3 + i; one.position.set(Math.cos(a) * (1 + Math.cos(b) * 0.52), Math.sin(a) * (1 + Math.cos(b) * 0.52), Math.sin(b) * 0.52); one.scale.setScalar(fused) })
    if (!held) { spin.multiplyScalar(0.96); tilt.quaternion.premultiply(turned.setFromAxisAngle(up, spin.x + energy * 0.0055)).premultiply(turned.setFromAxisAngle(right, spin.y)) }
    lean.lerp(pointer, 0.05)
    rings.rotation.set(lean.y * 0.25 * energy, lean.x * 0.35 * energy, 0)
    draw()
    frame = visible && !document.hidden && (!quiet || held || spin.length() > 0.0005) ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frame && visible && compiled) frame = requestAnimationFrame(tick) }

  const ray = new Raycaster()
  const hits = (event: PointerEvent) => {
    const box = el.getBoundingClientRect()
    ray.setFromCamera(new Vector2((event.clientX - box.x) / width * 2 - 1, 1 - (event.clientY - box.y) / height * 2), camera)
    return ray.intersectObjects([agent, person]).length > 0
  }
  const free = (event: Event) => !(event.target as HTMLElement).closest('a, button, input, .desk')
  const down = (event: PointerEvent) => { if (free(event) && hits(event)) { held = true; event.preventDefault(); wake() } }
  const move = (event: PointerEvent) => {
    pointer.set(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1)
    if (held) {
      spin.set(event.movementX * 0.007, event.movementY * 0.007)
      tilt.quaternion.premultiply(turned.setFromAxisAngle(up, spin.x)).premultiply(turned.setFromAxisAngle(right, spin.y))
    } else if (event.pointerType === 'mouse') host.style.cursor = free(event) && hits(event) ? 'grab' : ''
  }
  const release = () => { held = false }
  // A finger on a ring turns it instead of scrolling the page.
  const touch = (event: TouchEvent) => { if (held) event.preventDefault() }
  host.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', release); addEventListener('pointercancel', release)
  host.addEventListener('touchmove', touch, { passive: false })
  const size = new ResizeObserver(layout); size.observe(host)
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; wake() }); seen.observe(host)
  document.addEventListener('visibilitychange', wake)
  let waiting = 0
  const stopLevel = watch(level, () => { if (still()) { cancelAnimationFrame(frame); frame = 0 } wake() })
  const stop = watch(look, () => { waiting ||= requestAnimationFrame(() => { waiting = 0; dress(); wake() }) })
  layout(); dress()
  cleanup = () => {
    stop(); stopLevel(); size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(waiting)
    removeEventListener('pointermove', move); removeEventListener('pointerup', release); removeEventListener('pointercancel', release); document.removeEventListener('visibilitychange', wake)
    host.removeEventListener('pointerdown', down); host.removeEventListener('touchmove', touch); host.style.cursor = ''
    shape.dispose(); bead.dispose(); glass.dispose(); solid.dispose(); steel.dispose(); texture.dispose(); light?.dispose(); renderer.dispose()
  }
  // Shaders compile in the background: the page stays responsive.
  await renderer.compileAsync(scene, camera)
  if (gone) return
  compiled = true
  draw(); wake()
  emit('ready', true)
})
onBeforeUnmount(() => { gone = true; cleanup() })
</script>

<template><canvas ref="canvas" class="rings" aria-hidden="true" /></template>

<style scoped>
.rings { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; mask-image: linear-gradient(black 82%, transparent); }
</style>
