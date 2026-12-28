// What happens in the factory at one moment, and how it goes on. No drawing here.
import { screenOf, type Assembly } from './cubes'
import { smooth, stationX } from './layout'

/** A trip of the work along the line. */
interface Ride {
  from: number
  to: number
  /** The part of the trip that is done, from 0 to 1. */
  done: number
  seconds: number
  arrive: () => void
}
export interface FactoryState extends Assembly {
  stage: 'idea' | 'page' | 'app'
  /** What `built` goes to. */
  target: number
  safe: boolean
  /** Joy after a success or a fault: the work shakes, then calms down. */
  glad: number
  /** The station at work, or -1 on the road. */
  busy: number
  /** How far the barrier of the review is open. */
  open: number
  /** The flight of the rocket, from 0 to 1. */
  away: number
  /** Where the work is, then where the camera looks. */
  x: number
  eye: number
  /** How far the camera stands for the shape of the screen, and the zoom a person chose. */
  far: number
  near: number
  ride?: Ride
}

export const newState = (): FactoryState => ({
  screen: screenOf('split'),
  stage: 'idea',
  built: 0,
  target: 0,
  fault: false,
  safe: false,
  glad: 0,
  busy: -1,
  open: 0,
  away: 0,
  x: stationX(0),
  eye: stationX(0),
  far: 1,
  near: 1,
})

function roll(state: FactoryState, dt: number) {
  const { ride } = state
  if (!ride) return
  ride.done = Math.min(1, ride.done + dt / ride.seconds)
  state.x = ride.from + (ride.to - ride.from) * smooth(ride.done)
  if (ride.done < 1) return
  state.ride = undefined
  ride.arrive()
}

/** Moves everything by `dt` seconds. For a person who wants no motion, things are at their end at once. */
export function advance(state: FactoryState, dt: number, quiet: boolean) {
  roll(state, dt)
  const missing = state.target - state.built
  state.built = quiet ? state.target : state.built + Math.sign(missing) * Math.min(Math.abs(missing), dt * 0.55)
  state.glad = Math.max(0, state.glad - dt * 0.7)
  const wanted = state.stage === 'app' && state.x > stationX(5) + 0.4 ? 1 : 0
  state.open += (wanted - state.open) * (quiet ? 1 : 0.08)
  if (state.away > 0 && state.away < 1) state.away = Math.min(1, state.away + dt * 0.45)
}

/** The camera follows the work, a little late. */
export function follow(state: FactoryState, dt: number, quiet: boolean) {
  state.eye += (state.x - state.eye) * (quiet || !dt ? 1 : 1 - Math.exp(-dt * 3.4))
}
