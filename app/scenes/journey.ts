// The journey: a ball rolls along a career. It collects what each role taught, meets agents, and opens the last gate itself.
import { PCFShadowMap, PerspectiveCamera, Scene } from 'three'
import { disposeScene } from './dispose'
import { createGame } from './journey/game'
import type { JourneyState, Stop } from './journey/rules'
import { createWorld } from './journey/world'

export type { JourneyControls, JourneyState, Stop } from './journey/rules'

// eslint-disable-next-line max-params -- JourneyGame.vue calls it this way: the signature is public.
export function createJourney(
  canvas: HTMLCanvasElement,
  stops: Stop[],
  sentence: string[],
  report: (state: JourneyState) => void,
  still: () => boolean,
) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(48, 1, 0.1, 420)
  const world = createWorld({ renderer, scene, camera }, stops, sentence)
  const game = createGame(world, stops, report)
  const { ride } = game
  let running = false
  let request = 0
  let before = 0

  const draw = (dt: number, time = performance.now() / 1000) => world.draw(ride, dt, time, still())
  function loop(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    game.move(dt, now / 1000)
    draw(dt, now / 1000)
    game.tell()
    request = running ? requestAnimationFrame(loop) : 0
  }

  return {
    controls: game.controls,
    total: world.orbs.total,
    dress(night: boolean) {
      world.dress(night)
      if (!running) draw(0)
    },
    size(width: number, height: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      if (!running) draw(0)
    },
    run(value: boolean) {
      if (value === running) return
      running = value
      cancelAnimationFrame(request)
      if (value) {
        before = performance.now()
        request = requestAnimationFrame(loop)
      }
    },
    /** Rolls to a stop by itself. Without motion, it is simply there. */
    go(stop: number) {
      if (!still()) {
        game.aim(stop)
        return
      }
      game.jump(stop)
      world.jumpTo(ride.along)
      draw(0)
      game.tell()
    },
    open() {
      if (ride.opening) return
      const quiet = still()
      game.open(quiet)
      if (!quiet) world.burst()
    },
    /** One more round of fireworks. */
    again: () => world.finale.again(),
    view: () => ({ s: ride.along, v: ride.speed, running }),
    destroy() {
      running = false
      cancelAnimationFrame(request)
      disposeScene(scene)
      world.destroy()
      renderer.dispose()
    },
  }
}
export type Journey = NonNullable<ReturnType<typeof createJourney>>
