// Everything that stands in the scene. The order matters: it is the order of the draws of chance.
import type { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { createBall } from './ball'
import { createDrift, createSparks } from './blocks'
import { createChase } from './camera'
import { createDaylight } from './daylight'
import { createGate, createSquare } from './gate'
import { createHelpers } from './helpers'
import { createIslands } from './islands'
import { createOrbs } from './orbs'
import { createPaints } from './paints'
import { createRoad } from './road'
import { createRoadLights } from './road-lights'
import { drawRoad } from './road-mesh'
import type { Ride, Stop } from './rules'

interface Stage {
  renderer: WebGLRenderer
  scene: Scene
  camera: PerspectiveCamera
}

export function createWorld({ renderer, scene, camera }: Stage, stops: Stop[], sentence: string[]) {
  const road = createRoad(stops.length)
  const paints = createPaints()
  const little = littleSymbiose()
  drawRoad(scene, road, paints)
  const shine = createRoadLights(scene, road, paints)
  const islands = createIslands(scene, road, stops, { paints, little })
  const gate = createGate(scene, road, paints)
  const square = createSquare(scene, road, paints, sentence)
  const { finale } = square
  const orbs = createOrbs(scene, road, stops, paints)
  const drift = createDrift(scene, stops.length, paints)
  const ball = createBall(scene, road, paints)
  const helpers = createHelpers(scene, road, orbs, little)
  const sparks = createSparks(scene)
  const daylight = createDaylight(scene, renderer, paints)
  const chase = createChase(camera, road, square)
  let dusk = 0

  /** Night falls behind the gate, and the sentence rises. */
  function drawFinale(dt: number, time: number, quiet: boolean) {
    dusk = quiet ? 1 : Math.min(1, dusk + dt * 0.45)
    daylight.darken(dusk)
    finale.group.visible = true
    islands.hideLastName()
    finale.draw(dt, time, renderer.domElement.height * 0.9, quiet)
  }
  return {
    road,
    orbs,
    ball,
    helpers,
    finale,
    dress: daylight.dress,
    jumpTo: chase.jump,
    burst: () => sparks.burst(gate.at.clone().setY(gate.at.y + 4)),
    draw(ride: Ride, dt: number, time: number, quiet: boolean) {
      shine(ride.along)
      ball.draw(ride, dt)
      if (ride.opening) drawFinale(dt, time, quiet)
      chase.draw(ride, dt)
      daylight.follow(ball.position)
      if (!quiet) {
        islands.draw(time)
        drift(time)
      }
      gate.draw(ride.opened)
      sparks.draw(dt, time)
      renderer.render(scene, camera)
    },
    destroy() {
      little.destroy()
      daylight.destroy()
    },
  }
}
export type World = ReturnType<typeof createWorld>
