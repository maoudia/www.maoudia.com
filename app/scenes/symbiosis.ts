// The Fusion show: the page falls apart into points, and they build a face, a network, then both at once.
import { AdditiveBlending, Color, PerspectiveCamera, Points, Scene, ShaderMaterial, type WebGLRenderer } from 'three'
import { SHOW_FRAGMENT, SHOW_VERTEX } from './face/show-shader'
import { createShapes } from './face/show-shapes'

type Twin = Awaited<ReturnType<typeof loadTwin>>

const createUniforms = () => ({
  time: { value: 0 },
  one: { value: 0 },
  two: { value: 0 },
  three: { value: 0 },
  size: { value: 1 },
  dim: { value: 1 },
  photo: { value: 0 },
  person: { value: new Color('#ff8a3d') },
  agent: { value: new Color('#4d9bff') },
})

/** Where a part of the show is, from 0 to 1, at second `t`. */
const part = (t: number, from: number, long: number) => Math.min(1, Math.max(0, (t - from) / long))

/** What the points look like at second `t`, on a screen of this shape. */
function momentAt(t: number, aspect: number) {
  const [one, two, three] = [part(t, 1.3, 2.6), part(t, 6.2, 2.2), part(t, 10, 2.4)]
  // On a narrow screen the shapes shrink to stay inside.
  const fit = 1 + (Math.min(1, aspect * 1.12) - 1) * one
  const end = three * three * (3 - 2 * three)
  return {
    uniforms: {
      time: t / 1.9,
      photo: part(t, 11, 1.3),
      one,
      two,
      three,
      // Points that sit closer together add up to white: they need less light each.
      dim: 1 - one * (1 - two) * (1 - fit) * 0.9 - end * (0.42 + (1 - fit) * 0.5),
    },
    fit,
    scale: fit * (1 - end * 0.18),
    y: (aspect < 0.8 ? 0.236 : 0.177) * one + end * 0.15,
  }
}

function createShow(renderer: WebGLRenderer, { twin, dispose }: Twin, spots: DOMRect[]) {
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 50)
  camera.position.z = 4.4
  const unit = (2 * Math.tan(Math.PI / 12) * camera.position.z) / innerHeight
  const cloud = createShapes(twin, spots, unit)
  dispose()
  const look = createUniforms()
  const paint = new ShaderMaterial({
    uniforms: look,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: SHOW_VERTEX,
    fragmentShader: SHOW_FRAGMENT,
  })
  const points = new Points(cloud, paint)
  points.frustumCulled = false
  scene.add(points)
  return {
    size() {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(innerWidth, innerHeight, false)
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
    },
    draw(t: number) {
      const { uniforms, fit, scale, y } = momentAt(t, camera.aspect)
      for (const [name, value] of Object.entries(uniforms)) look[name as keyof typeof uniforms].value = value
      look.size.value = innerHeight * renderer.getPixelRatio() * 1.866 * (0.25 + fit * 0.75)
      points.scale.setScalar(scale)
      points.position.y = y
      renderer.render(scene, camera)
    },
    destroy() {
      cloud.dispose()
      paint.dispose()
      renderer.dispose()
    },
  }
}

/** `spots` are the blocks of the page, in pixels: the points start on their edges. */
export async function createSymbiosis(canvas: HTMLCanvasElement, spots: DOMRect[]) {
  const [renderer, portrait] = [createRenderer(canvas), await loadTwin()]
  if (!renderer) {
    portrait.dispose()
    return
  }
  const show = createShow(renderer, portrait, spots)
  show.size()
  return show
}
export type Symbiosis = NonNullable<Awaited<ReturnType<typeof createSymbiosis>>>
