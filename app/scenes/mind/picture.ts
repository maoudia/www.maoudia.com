// The brain on its canvas: what is drawn in one image, and in which colours.
import {
  AdditiveBlending,
  Group,
  LinearSRGBColorSpace,
  NormalBlending,
  PerspectiveCamera,
  Scene,
  Vector2,
  Vector3,
  type ShaderMaterial,
  type WebGLRenderer,
} from 'three'
import { createCrowd } from './crowd'
import { createFibres } from './fibres'
import { createSkin, createUniforms, type Uniforms } from './skin'
import { createView, drift, easeView, OPENING } from './view'

const colorNumber = (name: string) => Number.parseInt(cssHex(name), 16)

/** What floats over the top of the brain: the parts to choose on a wide screen, the zoom on a phone. */
function headOf(stage: HTMLElement) {
  const parts = stage.parentElement!.querySelector<HTMLElement>('.areas')!
  return getComputedStyle(parts).position === 'absolute' ? parts.offsetHeight + 12 : 56
}

/** By day the brain is ink on paper, by night it is light. */
function dressBrain(uniforms: Uniforms, paints: ShaderMaterial[]) {
  const day = !document.documentElement.classList.contains('dark')
  uniforms.day.value = Number(day)
  uniforms.person.value.setHex(colorNumber('--person'), LinearSRGBColorSpace)
  uniforms.agent.value.setHex(colorNumber('--agent'), LinearSRGBColorSpace)
  for (const paint of paints) {
    paint.blending = day ? NormalBlending : AdditiveBlending
    paint.needsUpdate = true
  }
}

export function createPicture(renderer: WebGLRenderer, mind: Mind, labels: HTMLElement[]) {
  const scene = new Scene()
  const camera = new PerspectiveCamera(OPENING, 1, 0.1, 30)
  const brain = new Group()
  scene.add(brain)
  const places = mind.neurons.map((neuron) => new Vector3(...neuron.at))
  const shift = places.map(() => new Vector2())
  const uniforms = createUniforms(shift)
  const skin = createSkin(uniforms)
  const fibres = createFibres(mind, places, uniforms)
  brain.add(skin.object, fibres.object)
  const crowd = createCrowd({ mind, labels, places, shift })
  const view = createView()
  let head = 56
  let last = 0
  let calm = false
  let faded = 0

  function aimCamera() {
    camera.zoom = view.zoom
    camera.position.x = view.panX
    camera.position.y = view.panY
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  return {
    view,
    crowd,
    settled: fibres.settled,
    /** Lights some neurons. When a person chose them, the brain almost stops, so that they can read. */
    light(chosen: Set<number>, slow: boolean, middle?: number) {
      calm = slow
      faded = chosen.size ? 1 : 0
      crowd.choose(chosen, middle)
      fibres.light(chosen)
      skin.glowAround([...chosen].map((i) => places[i]!))
    },
    draw(now: number, quiet: boolean) {
      const step = Math.min(50, now - last)
      last = now
      /** The same speed at 30, 60 or 120 images a second: a phone that saves its battery draws 30. */
      const pace = (share: number) => (quiet ? 1 : 1 - (1 - share) ** (step / 16.7))
      uniforms.time.value = quiet ? 3 : now / 1000
      uniforms.awake.value += (1 - uniforms.awake.value) * pace(0.045)
      uniforms.focus.value += (faded - uniforms.focus.value) * pace(0.08)
      if (!quiet) drift(view, step, calm)
      brain.rotation.set(view.tilt, view.turn, 0)
      fibres.ease(pace(0.09))
      easeView(view, pace(0.16))
      aimCamera()
      crowd.project(brain.rotation, camera, view)
      crowd.spread(view, head, quiet ? 80 : 6)
      crowd.write(view, pace(0.14))
      renderer.render(scene, camera)
    },
    layout(stage: HTMLElement) {
      crowd.forget()
      head = headOf(stage)
      view.wide = stage.clientWidth
      view.high = stage.clientHeight
      const scale = Math.min(devicePixelRatio, 2)
      renderer.setPixelRatio(scale)
      renderer.setSize(view.wide, view.high, false)
      camera.aspect = view.wide / view.high
      view.far = Math.max(4.5, 5.9 / camera.aspect)
      camera.position.set(0, 0, view.far)
      camera.updateProjectionMatrix()
      uniforms.size.value = view.high * scale * 0.031
    },
    dress: () => dressBrain(uniforms, [skin.paint, fibres.paint]),
    destroy() {
      skin.dispose()
      fibres.dispose()
      renderer.dispose()
    },
  }
}
