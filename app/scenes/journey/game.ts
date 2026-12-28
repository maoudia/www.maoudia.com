// The game: the controls move the ball, the ball and the agents collect, and the page is told.
import {
  bounce,
  helpersStop,
  keyOf,
  rideFrom,
  roll,
  stateOf,
  steering,
  type JourneyControls,
  type JourneyState,
  type Stop,
} from './rules'
import type { World } from './world'

export function createGame({ road, orbs, ball, helpers }: World, stops: Stop[], report: (state: JourneyState) => void) {
  const controls: JourneyControls = { x: 0, y: 0, jump: false }
  const ride = rideFrom(road.at[0]!)
  const joinAt = helpersStop(stops)
  let told = ''
  return {
    controls,
    ride,
    move(dt: number, time: number) {
      const push = steering(ride, controls, () => orbs.nextLane(ride))
      roll(ride, push, ride.opening ? road.length - 7 : road.last - 2.2, dt)
      bounce(ride, controls.jump, dt)
      controls.jump = false
      if (!helpers.joined() && joinAt > 0 && ride.along > road.at[joinAt]! - 1) helpers.join(road.at[joinAt]!)
      if (ride.opening) ride.opened = Math.min(1, ride.opened + dt * 0.8)
      orbs.move(ride, ball.position, dt, time)
      helpers.move(ride.along, ball.position, dt, time)
    },
    tell() {
      const state = stateOf(ride, road.at, road.length, { collected: orbs.collected, helpers: helpers.joined() })
      const now = keyOf(state)
      if (now === told) return
      told = now
      report(state)
    },
    /** Rolls to a stop by itself. */
    aim(stop: number) {
      ride.goal = placeOf(stop)
    },
    /** Without motion, it is simply there. */
    jump(stop: number) {
      ride.along = placeOf(stop)
      ride.speed = 0
      orbs.takeBehind(ride.along)
    },
    open(quiet: boolean) {
      const end = road.length - 8
      ride.opening = true
      ride.goal = quiet ? undefined : end
      if (!quiet) return
      ride.opened = 1
      ride.along = end
    },
  }
  /** At the gate, the ball stops just before the doors. */
  function placeOf(stop: number) {
    return stop === stops.length - 1 ? road.last - 4 : road.at[stop]!
  }
}
