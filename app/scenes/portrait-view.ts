// The portrait in motion: the layers slide with the pointer, and the digital twin steps out of the photo or merges with it.
// It draws the twin on the canvas, and gives the photo its place with CSS variables on the figure.
import { PerspectiveCamera, Scene } from 'three'
import type { Level } from '../../shared/domain/method.ts'
import { loadTwin } from './portrait'
import { createRenderer } from './stage'

interface PortraitMood {
  level: Level
  energy: number
  /** Nothing should move. */
  quiet: boolean
}
type Twin = Awaited<ReturnType<typeof loadTwin>>

const within = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))

/** Where the pointer is around the portrait, from -1 to 1 on both sides. */
function followPointer(box: HTMLElement) {
  const pointer = { x: 0, y: 0 }
  const follow = (event: PointerEvent) => {
    const at = box.getBoundingClientRect()
    pointer.x = within(((event.clientX - at.x - at.width / 2) / innerWidth) * 1.8, -1, 1)
    pointer.y = within(((event.clientY - at.y - at.height / 2) / innerHeight) * 1.5, -1, 1)
  }
  addEventListener('pointermove', follow, { passive: true })
  return { pointer, stop: () => removeEventListener('pointermove', follow) }
}

/** Writes numbers as CSS variables, only when what is written changes. */
function createWriter(figure: HTMLElement) {
  const written: Record<string, string> = {}
  return (values: Record<string, number>) => {
    for (const [name, value] of Object.entries(values)) {
      const text = value.toFixed(3)
      if (written[name] === text) continue
      written[name] = text
      figure.style.setProperty(name, text)
    }
  }
}

/** Moves everything one step closer to the mood of the moment. */
function createMotion(portrait: Twin, figure: HTMLElement, pointer: { x: number; y: number }) {
  const { twin, look } = portrait
  const write = createWriter(figure)
  const mix = { twin: 0, merge: 0 }
  const lean = { x: 0, y: 0 }
  // Under a finger the layers stay still: moving them makes a phone paint the whole tile again, 60 times a second.
  const touch = matchMedia('(pointer: coarse)').matches
  let before = 0

  function blend(level: Level, ease: number) {
    mix.twin += (Number(level !== 'hand') - mix.twin) * ease
    mix.merge += (Number(level === 'fusion') - mix.merge) * ease
  }
  function leanTo(x: number, y: number, ease: number) {
    lean.x += (x - lean.x) * ease
    lean.y += (y - lean.y) * ease
  }
  return ({ level, energy, quiet }: PortraitMood, now: number, wide: number) => {
    const time = quiet ? 2.4 : now / 1000
    const elapsed = Math.min(0.1, (now - before) / 1000)
    before = now
    const pace = (speed: number) => (quiet ? 1 : 1 - Math.exp(-elapsed * speed))
    const sway = quiet || touch ? 0 : Math.sin(time * 0.6) * 0.25 * (0.4 + energy)
    blend(level, pace(3.4))
    leanTo(quiet ? 0 : pointer.x + sway, quiet ? 0 : pointer.y, pace(4.4))
    // Merged, the twin lies flat on the photo, so that the two halves meet.
    const free = 1 - mix.merge
    const apart = mix.twin * free
    const room = within((wide - 0.75) * 0.5, 0.12, 0.34)
    twin.position.set(apart * room * 1.15, apart * 0.015, -apart * 0.32 - 0.004)
    twin.rotation.set(lean.y * 0.05 * free, lean.x * 0.16 * free, 0)
    look.time.value = time
    look.shown.value = mix.twin
    look.merge.value = mix.merge
    look.free.value = free
    look.seam.value = 0
    write({ '--x': lean.x, '--y': lean.y, '--apart': apart * room * 0.72, '--merge': mix.merge })
  }
}

/** Nothing without WebGL: the photo stays. `mood` is read at each frame, and `wake` draws again after it changed. */
export async function createPortraitView(canvas: HTMLCanvasElement, mood: () => PortraitMood) {
  const box = canvas.parentElement!
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const portrait = await loadTwin().catch(() => undefined)
  if (!portrait) {
    renderer.dispose()
    return
  }
  const scene = new Scene()
  const camera = new PerspectiveCamera(22, 1, 0.1, 20)
  scene.add(portrait.twin)
  const distance = 0.5 / Math.tan((camera.fov * Math.PI) / 360)
  camera.position.z = distance
  const { pointer, stop } = followPointer(box)
  const move = createMotion(portrait, box.parentElement!, pointer)

  let frame = 0
  let visible = false
  function draw(now: number) {
    const current = mood()
    move(current, now, camera.aspect)
    renderer!.render(scene, camera)
    frame = visible && !document.hidden && !current.quiet ? requestAnimationFrame(draw) : 0
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function layout() {
    const scale = Math.min(devicePixelRatio, 2)
    renderer!.setPixelRatio(scale)
    renderer!.setSize(box.clientWidth, box.clientHeight, false)
    camera.aspect = box.clientWidth / box.clientHeight
    camera.updateProjectionMatrix()
    portrait!.look.size.value = box.clientHeight * scale * distance * 0.0086
    wake()
  }
  const size = new ResizeObserver(layout)
  size.observe(box)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (visible) wake()
  })
  seen.observe(box)
  document.addEventListener('visibilitychange', wake)
  wake()
  return {
    wake,
    destroy() {
      stop()
      size.disconnect()
      seen.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', wake)
      portrait.dispose()
      renderer.dispose()
    },
  }
}
