// A software factory: an idea rolls along one line and leaves as a working app. The camera follows it from station to station.
import { PCFShadowMap, PerspectiveCamera, Scene, type Texture, type WebGLRenderer } from 'three'
import { disposeScene } from './dispose'
import { createClock } from './factory/clock'
import { buildCarrier, createCrew } from './factory/crew'
import { buildHall } from './factory/hall'
import { createLight } from './factory/light'
import { createMaterials, dressMaterials, tintSignal } from './factory/materials'
import { advance, follow, newState, type FactoryState } from './factory/state'
import { buildStations, createSigns } from './factory/stations'
import { createStory } from './factory/story'
import { createWork } from './factory/work'

export type { Station } from './factory/story'

/** Everything in the scene, and how it looks at one moment. */
function buildFactory(scene: Scene, names: string[]) {
  const materials = createMaterials()
  const crew = createCrew(materials)
  const hall = buildHall(scene, materials)
  const carrier = buildCarrier(scene, materials)
  const { stations, shield, barrier, rocket } = buildStations(scene, names.length, materials, crew)
  const signs = createSigns(stations, names)
  const work = createWork(scene, materials)
  const light = createLight(scene)

  const move = ({ ride, busy }: FactoryState, time: number, dt: number) => {
    if (ride) hall.roll(dt * Math.sign(ride.to - ride.from))
    carrier.move(time)
    crew.move(time, stations[busy])
    shield.rotation.y += dt * (busy === 4 ? 3 : 0.5)
    shield.rotation.x += dt * 0.2
  }
  return {
    light,
    move,
    tint: (color: string) => tintSignal(materials, color),
    show(state: FactoryState, time: number, quiet: boolean, lift: number) {
      work.show(state, time, quiet, lift)
      barrier.rotation.x = -state.open * 1.25
      rocket.position.y = 0.5 + lift
    },
    dress(night: boolean) {
      const colors = { person: cssColor('--person'), agent: cssColor('--agent') }
      dressMaterials(materials, colors, night)
      work.dress(colors)
      signs.paint(`#${colors.person.getHexString()}`, `#${cssHex('--key')}`)
      light.dress(night)
    },
    destroy() {
      disposeScene(scene)
      work.destroy()
      crew.destroy()
    },
  }
}

function aimCamera(camera: PerspectiveCamera, { eye, far, near }: FactoryState, lift: number) {
  const back = far / near
  camera.position.set(eye + 1.6 * back, 1.75 + (4.6 * far - 1.75) / near + lift * 0.5, 12.4 * back)
  camera.lookAt(eye, 1.75 + lift * 0.72, 0)
}

function createView(renderer: WebGLRenderer, names: string[], still: () => boolean) {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 120)
  const factory = buildFactory(scene, names)
  const state = newState()
  let light: Texture | undefined
  return {
    state,
    tint: factory.tint,
    draw(dt: number) {
      const time = performance.now() / 1000
      const quiet = still()
      advance(state, dt, quiet)
      const lift = state.away ** 2 * 6.5
      factory.show(state, time, quiet, lift)
      if (!quiet) factory.move(state, time, dt)
      follow(state, dt, quiet)
      aimCamera(camera, state, lift)
      factory.light.follow(state.eye)
      renderer.render(scene, camera)
    },
    dress(night: boolean) {
      light?.dispose()
      light = skyLight(renderer)
      scene.environment = light
      scene.environmentIntensity = night ? 0.6 : 0.45
      factory.dress(night)
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      state.far = Math.max(1, 1.25 / camera.aspect)
      camera.updateProjectionMatrix()
    },
    destroy() {
      factory.destroy()
      light?.dispose()
      renderer.dispose()
    },
  }
}

export function createFactory(canvas: HTMLCanvasElement, names: string[], still: () => boolean) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const view = createView(renderer, names, still)
  const { state, draw, tint } = view
  const clock = createClock(draw, still)
  return {
    ...createStory({ state, clock, draw, still, tint }),
    rest: clock.rest,
    zoom(value: number) {
      state.near = value
      clock.refresh()
    },
    dress(night: boolean) {
      view.dress(night)
      clock.refresh()
    },
    size(width: number, height: number) {
      view.size(width, height)
      clock.refresh()
    },
    run: clock.run,
    destroy() {
      clock.stop()
      state.ride?.arrive()
      clock.endPauses()
      view.destroy()
    },
  }
}
export type Factory = NonNullable<ReturnType<typeof createFactory>>
