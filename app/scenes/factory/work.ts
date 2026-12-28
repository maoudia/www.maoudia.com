// The work in progress: an idea, then a page, then the app itself.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  MeshPhysicalMaterial,
  Object3D,
  Points,
  PointsMaterial,
  SphereGeometry,
  Vector3,
  type Scene,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { cubeAt, CUBES, type Assembly } from './cubes'
import { sparkAt } from './layout'
import type { Materials } from './materials'
import { add } from './mesh'
import type { FactoryState } from './state'

const SPARKS = 90
const FAULT = '#e5484d'

function buildPage(work: Group, { white, ink, orange }: Materials) {
  const page = new Group()
  work.add(page)
  add(page, new RoundedBoxGeometry(1.7, 2.2, 0.12, 4, 0.07), white)
  for (let i = 0; i < 4; i++)
    add(page, new RoundedBoxGeometry(1.1, 0.12, 0.05, 2, 0.02), i ? ink : orange, [0, 0.65 - i * 0.4, 0.08])
  return page
}

/** The cubes of the app, in one draw. */
function createSwarm(work: Group) {
  const swarm = new InstancedMesh(
    new RoundedBoxGeometry(0.3, 0.3, 0.24, 2, 0.05),
    new MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6 }),
    CUBES,
  )
  swarm.instanceMatrix.setUsage(DynamicDrawUsage)
  swarm.frustumCulled = false
  swarm.castShadow = true
  work.add(swarm)
  const colors: Record<string, string> = { H: '#ff6a13', O: '#ff8d47', b: '#2f7cf6', w: '#eef2fa' }
  const cube = new Object3D()
  const start = new Vector3()
  const seat = new Vector3()
  return {
    swarm,
    dress({ person, agent }: Record<'person' | 'agent', Color>) {
      colors.H = `#${person.getHexString()}`
      colors.O = `#${person.clone().lerp(new Color('white'), 0.25).getHexString()}`
      colors.b = `#${agent.getHexString()}`
    },
    pose(assembly: Assembly, time: number) {
      for (let i = 0; i < CUBES; i++) {
        const one = cubeAt(i, assembly, time)
        cube.position.lerpVectors(start.set(...one.start), seat.set(...one.seat), one.seated)
        cube.rotation.set(...one.turn)
        cube.scale.setScalar(one.shown ? 1 : 0.001)
        cube.updateMatrix()
        swarm.setMatrixAt(i, cube.matrix)
        swarm.setColorAt(i, new Color(one.broken ? FAULT : (colors[one.kind] ?? '#fff')))
      }
      swarm.instanceMatrix.needsUpdate = true
      if (swarm.instanceColor) swarm.instanceColor.needsUpdate = true
    },
  }
}

/** Sparks fly from the hands while the agents build. */
function createSparks(scene: Scene) {
  const places = new Float32Array(SPARKS * 3)
  const sparks = new Points(
    new BufferGeometry().setAttribute('position', new BufferAttribute(places, 3)),
    new PointsMaterial({ color: '#ffb347', size: 0.09, transparent: true, depthWrite: false }),
  )
  sparks.frustumCulled = false
  scene.add(sparks)
  return {
    show(visible: boolean, x: number, time: number) {
      sparks.visible = visible
      if (!visible) return
      for (let i = 0; i < SPARKS; i++) places.set(sparkAt(i, x, time), i * 3)
      sparks.geometry.attributes.position!.needsUpdate = true
    },
  }
}

export function createWork(scene: Scene, materials: Materials) {
  const work = new Group()
  scene.add(work)
  const idea = add(work, new SphereGeometry(0.55, 40, 28), materials.orange)
  const page = buildPage(work, materials)
  const device = add(work, new RoundedBoxGeometry(2.5, 2.7, 0.2, 5, 0.18), materials.ink, [0, 0, -0.18])
  const shell = add(work, new SphereGeometry(1.85, 40, 28), materials.glass)
  shell.castShadow = false
  const { swarm, dress, pose } = createSwarm(work)
  const sparks = createSparks(scene)

  const place = ({ x, away, glad }: FactoryState, time: number, quiet: boolean, lift: number) => {
    const float = quiet ? 0 : Math.sin(time * 2) * (away === 1 ? 0.16 : 0.06)
    work.position.set(x, 1.95 + float + lift, 0)
    work.rotation.y = quiet ? 0 : Math.sin(time * 0.9) * 0.16
    work.rotation.z = Math.sin(glad * 12) * glad * 0.12
    idea.scale.setScalar(1 + (quiet ? 0 : Math.sin(time * 3) * 0.06))
  }
  return {
    dress,
    show(state: FactoryState, time: number, quiet: boolean, lift: number) {
      const { stage, x, busy, built, target } = state
      place(state, time, quiet, lift)
      idea.visible = stage === 'idea'
      page.visible = stage === 'page'
      device.visible = swarm.visible = stage === 'app'
      shell.visible = state.safe && stage === 'app'
      if (stage === 'app') pose(state, quiet ? 0 : time)
      sparks.show(!quiet && busy === 2 && built < target, x, time)
    },
    destroy: () => swarm.dispose(),
  }
}
