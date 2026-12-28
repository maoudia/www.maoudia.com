// The surface of the brain: a cloud of points that glows around the lit neurons.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Points,
  ShaderMaterial,
  type Vector2,
  type Vector3,
} from 'three'
import { brainShape } from './cortex'
import { SKIN_FRAGMENT, SKIN_VERTEX } from './shaders'

/** What the skin and the fibres read in each image. `shift` is how far each neuron is pushed on the screen, in the units of the view at a distance of one. */
export const createUniforms = (shift: Vector2[]) => ({
  time: { value: 0 },
  size: { value: 1 },
  awake: { value: 0 },
  shift: { value: shift },
  day: { value: 0 },
  focus: { value: 0 },
  person: { value: new Color() },
  agent: { value: new Color() },
})
export type Uniforms = ReturnType<typeof createUniforms>

export function createSkin(uniforms: Uniforms) {
  const { at, fold } = brainShape()
  const glow = new Float32Array(fold.length)
  const shape = new BufferGeometry()
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  shape.setAttribute('fold', new BufferAttribute(new Float32Array(fold), 1))
  shape.setAttribute('glow', new BufferAttribute(glow, 1))
  const paint = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: SKIN_VERTEX,
    fragmentShader: SKIN_FRAGMENT,
  })
  const glowAt = (i: number, spots: Vector3[]) => {
    let best = 0
    for (const spot of spots) {
      const distance = (at[i * 3]! - spot.x) ** 2 + (at[i * 3 + 1]! - spot.y) ** 2 + (at[i * 3 + 2]! - spot.z) ** 2
      best = Math.max(best, Math.exp(-distance / 0.05))
    }
    return best
  }
  return {
    object: new Points(shape, paint),
    paint,
    glowAround(spots: Vector3[]) {
      for (let i = 0; i < glow.length; i++) glow[i] = glowAt(i, spots)
      shape.getAttribute('glow').needsUpdate = true
    },
    dispose() {
      shape.dispose()
      paint.dispose()
    },
  }
}
