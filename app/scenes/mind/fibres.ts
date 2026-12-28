// One tapered fibre per link between two neurons, and the signals that run along them.
import {
  AdditiveBlending,
  BufferAttribute,
  Mesh,
  QuadraticBezierCurve3,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { FIBRE_FRAGMENT, fibreVertex } from './shaders'
import type { Uniforms } from './skin'

const STEPS = 28
const SIDES = 5
const POINTS = (STEPS + 1) * (SIDES + 1)

/** A fibre bends a little on its way, each one to its own side. */
function curveOf(start: Vector3, end: Vector3, i: number) {
  const middle = start.clone().add(end).multiplyScalar(0.5)
  const side = new Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 3.1))
  middle.add(side.multiplyScalar(start.distanceTo(end) * 0.2))
  return new QuadraticBezierCurve3(start, middle, end)
}

function buildFibre({ neurons, synapses }: Mind, places: Vector3[], i: number) {
  const [from, to] = synapses[i]!
  const target = neurons[to]!
  const radius = target.kind === 'role' ? 0.017 : 0.0095
  const tube = new TubeGeometry(curveOf(places[from]!, places[to]!, i), STEPS, radius, SIDES)
  const along = tube.getAttribute('uv')
  const info = new Float32Array(POINTS * 3)
  const ends = new Float32Array(POINTS * 2)
  for (let point = 0; point < POINTS; point++) {
    info.set([along.getX(point), (i * 0.618) % 1, target.lobe === 'agents' ? 1 : 0], point * 3)
    ends.set([from, to], point * 2)
  }
  tube.setAttribute('info', new BufferAttribute(info, 3))
  tube.setAttribute('ends', new BufferAttribute(ends, 2))
  return tube
}

export function createFibres(mind: Mind, places: Vector3[], uniforms: Uniforms) {
  const { neurons, synapses } = mind
  const tubes = synapses.map((_, i) => buildFibre(mind, places, i))
  const web = mergeGeometries(tubes)
  tubes.forEach((tube) => tube.dispose())
  const on = new Float32Array(synapses.length * POINTS)
  web.setAttribute('on', new BufferAttribute(on, 1))
  const paint = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: fibreVertex(neurons.length),
    fragmentShader: FIBRE_FRAGMENT,
  })
  const power = new Float32Array(synapses.length)
  const goal = new Float32Array(synapses.length)
  let settled = false
  return {
    object: new Mesh(web, paint),
    paint,
    /** Nothing changes any more. */
    settled: () => settled,
    /** Lights the fibres between two lit neurons. */
    light(lit: Set<number>) {
      synapses.forEach(([from, to], i) => {
        goal[i] = lit.has(from) && lit.has(to) ? 1 : 0
      })
      settled = false
    },
    /** Goes a part of the way to the wanted light, or all of it. */
    ease(share: number) {
      if (settled) return
      settled = true
      for (let i = 0; i < power.length; i++) {
        const gap = goal[i]! - power[i]!
        power[i] = share === 1 || Math.abs(gap) < 0.01 ? goal[i]! : power[i]! + gap * share
        if (power[i] !== goal[i]) settled = false
        on.fill(power[i]!, i * POINTS, (i + 1) * POINTS)
      }
      web.getAttribute('on').needsUpdate = true
    },
    dispose() {
      web.dispose()
      paint.dispose()
    },
  }
}
