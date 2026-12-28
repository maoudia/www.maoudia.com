// The room, and how it looks at one moment.
import {
  CylinderGeometry,
  Group,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { disposeScene } from '../dispose'
import { buildKeyboard, buildLaptop, buildMonitor, buildMouse } from './computer'
import { buildBag, buildChair, buildLegs, buildTable } from './furniture'
import { buildGadgets } from './gadgets'
import { createLight } from './light'
import { add, createMaterials, placeIn, type Things } from './parts'
import { jumpAt, topAt, towards } from './rules'
import { buildHeadphones, buildSpeakers } from './sound'

/** The desk and everything on it move together, the feet stay. */
function buildRoom(scene: Scene) {
  const materials = createMaterials()
  const things: Things = new Map()
  const top = new Group()
  const [onDesk, onFloor] = [placeIn(things, top), placeIn(things, scene)]
  add(scene, new CylinderGeometry(7.6, 7.6, 0.24, 96), materials.rug, [0, -0.12, 0.6])
  scene.add(top)
  buildTable(onDesk, materials)
  const stretchLegs = buildLegs(scene, materials)
  buildMonitor(onDesk, materials)
  buildLaptop(onDesk, materials)
  const keyboard = buildKeyboard(onDesk, materials)
  buildMouse(onDesk, materials)
  buildSpeakers(onDesk, materials)
  buildHeadphones(onDesk, materials)
  buildGadgets(onDesk, materials)
  buildChair(onFloor, materials)
  buildBag(onFloor, materials)
  return { rug: materials.rug, things, top, stretchLegs, keyboard }
}

export function createView(renderer: WebGLRenderer, still: () => boolean) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  const { rug, things, top, stretchLegs, keyboard } = buildRoom(scene)
  const chair = things.get('chair')!
  const light = createLight(scene, top)
  let reflections: Texture | undefined
  /** `up` and `yaw` follow `goal` and `aim`. `far` keeps the desk inside a narrow screen. */
  const state = { up: 0, goal: 0, yaw: -0.32, aim: -0.32, far: 1, chosen: '', since: 0, over: '' }

  function raiseDesk(up: number) {
    top.position.y = topAt(up)
    stretchLegs(up)
    // The chair makes room for a person who stands.
    chair.position.set(1.5 + up * 2.6, 0, 3.7 - up * 0.2)
    chair.rotation.y = 0.5 + up * 0.8
  }
  /** The chosen object floats, the one under the pointer rises a little. */
  function liftOf(id: string, time: number, quiet: boolean) {
    if (id !== state.chosen) return id === state.over ? 0.05 : 0
    return quiet ? 0.1 : jumpAt(time - state.since) + (0.1 + Math.sin(time * 2.4) * 0.04)
  }
  function aimCamera({ up, yaw, far }: typeof state) {
    camera.position.set(Math.sin(yaw) * 14.5 * far, 8.6 * far + up * 0.8, Math.cos(yaw) * 14.5 * far)
    camera.lookAt(0, 2.75 + up * 0.7, 0.35)
  }
  return {
    scene,
    camera,
    state,
    draw(dt: number) {
      const time = performance.now() / 1000
      const quiet = still()
      state.up = quiet ? state.goal : towards(state.up, state.goal, 2.6, dt)
      state.yaw = quiet ? state.aim : towards(state.yaw, state.aim, 7, dt)
      raiseDesk(state.up)
      things.forEach((thing, id) => {
        if (id !== 'desk') thing.position.y = thing.userData.y + liftOf(id, time, quiet)
      })
      keyboard.glow(quiet ? 0 : time)
      aimCamera(state)
      renderer.render(scene, camera)
    },
    dress(night: boolean) {
      reflections?.dispose()
      reflections = skyLight(renderer)
      scene.environment = reflections
      scene.environmentIntensity = night ? 0.45 : 0.55
      rug.color.set(night ? '#3b4a72' : '#dbe4f4')
      light.dress(night)
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      state.far = Math.max(1, 1.62 / camera.aspect)
      camera.updateProjectionMatrix()
    },
    destroy() {
      disposeScene(scene)
      keyboard.destroy()
      reflections?.dispose()
      renderer.dispose()
    },
  }
}
