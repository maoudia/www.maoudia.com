// The rules of the journey, without a screen: where things stand, and how the ball moves.
export interface Stop {
  id: string
  title: string
  years: string
  world: 'start' | 'fiber' | 'chain' | 'office' | 'store' | 'team' | 'board' | 'local' | 'page' | 'gate'
  gems: string[]
}
export interface JourneyState {
  stop: number
  collected: string[]
  helpers: boolean
  atGate: boolean
  dusk: boolean
  done: boolean
  progress: number
}
export interface JourneyControls {
  x: number
  y: number
  jump: boolean
}
/** The ball, in distances: along the road, across it, and above it. */
export interface Ride {
  along: number
  speed: number
  across: number
  sideSpeed: number
  height: number
  climb: number
  /** Where it rolls by itself. */
  goal?: number
  /** The person opened the last gate. */
  opening: boolean
  /** How far the gate is open, from 0 to 1. */
  opened: number
}
interface Push {
  push: number
  steer: number
}
type Place = [x: number, y: number, z: number]

/** Half the width of the road. */
export const HALF = 3.6
export const RADIUS = 0.85
const GAP = 52
/** Where the agents join: from there they collect too. */
const HELPERS_AT = 'board'
const BENDS = [0, 9, -11, 10, -9, 8, -8, 0]
const HEIGHTS = [0, 2.4, 0.5, 3.2, 1, 2.6]
const GEM_LANES = [-2, 0.2, 2, 0, -2.2, 1.8, -0.4, 2.2]

const within = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))
export const share = (value: number) => Math.min(1, Math.max(0, value))
export const depthOf = (stop: number) => -stop * GAP

/** The points the road goes through: one at each stop, one bend between two stops. */
export function roadPoints(count: number): Place[] {
  const bend = (i: number) => BENDS[i % BENDS.length]!
  const points: Place[] = [[0, 0, 22]]
  for (let i = 0; i < count; i++) {
    points.push([bend(i), HEIGHTS[i % 6]!, depthOf(i)])
    if (i < count - 1)
      points.push([(bend(i) + bend(i + 1)) / 2 + (i % 2 ? 7 : -7), 1 + (i % 3) * 1.4, -(i + 0.5) * GAP])
  }
  points.push([0, 1, -(count - 1) * GAP - 26])
  return points
}

/** Blocks around the road. The same number always gives the same block. */
export function driftBlock(index: number, count: number) {
  const roll = (salt: number) => {
    const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5
    return value - Math.floor(value)
  }
  const size = 0.8 + roll(1) * 3.4
  const away = (roll(2) > 0.5 ? 1 : -1) * (26 + roll(3) * 50)
  return {
    size,
    at: [away, -16 + roll(4) * 34, 20 - roll(5) * (count * GAP + 30)] as Place,
    axis: [roll(6), roll(7), roll(8)] as Place,
    angle: roll(9) * 6,
  }
}

/** The stop where the agents join. */
export const helpersStop = (stops: Stop[]) => stops.findIndex((stop) => stop.world === HELPERS_AT)

/** What each role taught waits on the road that leads to it. */
export function gemPlaces(stops: Stop[], at: number[]) {
  return stops.flatMap((stop, i) => {
    if (!i) return []
    const before = at[i - 1]!
    const names = stop.gems.slice(0, 8)
    return names.map((name, k) => ({
      along: before + (at[i]! - before) * (0.2 + (0.7 * k) / names.length),
      across: GEM_LANES[k % 8]!,
      name,
      cool: k % 2 === 1,
    }))
  })
}
/** After the agents join, tasks fill all lanes: too many for one ball. */
export const taskPlaces = (from: number) =>
  Array.from({ length: 24 }, (_, i) => ({ along: from + 9 + Math.floor(i / 3) * 4.3, across: ((i % 3) - 1) * 2.5 }))

export const rideFrom = (along: number): Ride => ({
  along: Math.max(0, along - 9),
  speed: 0,
  across: 0,
  sideSpeed: 0,
  height: 0,
  climb: 0,
  opening: false,
  opened: 0,
})

/** Rolls towards the goal, and slows down to take the next gem on the way. */
function autopilot(ride: Ride, goal: number, nextGem?: number): Push {
  const left = goal - ride.along
  const lane = left > 0 ? nextGem : undefined
  const aside = lane !== undefined && Math.abs(lane - ride.across) > 1.2
  return {
    push: within(left / 9, 0.85) * (aside ? 0.45 : 1),
    steer: within(((lane ?? 0) - ride.across) * 2.4, 1),
  }
}
const arrived = (ride: Ride, goal: number) => Math.abs(goal - ride.along) < 0.6 && Math.abs(ride.speed) < 1.5

/** The person always wins over the autopilot. */
export function steering(ride: Ride, controls: JourneyControls, nextGem: () => number | undefined): Push {
  const { goal } = ride
  const own = { push: controls.y, steer: controls.x }
  if (goal === undefined) return own
  if (own.push || own.steer) {
    ride.goal = undefined
    return own
  }
  if (arrived(ride, goal)) ride.goal = undefined
  return autopilot(ride, goal, nextGem())
}

/** One step on the road. It ends at `wall`, and both sides send the ball back. */
export function roll(ride: Ride, { push, steer }: Push, wall: number, dt: number) {
  ride.speed += (push * 27 - ride.speed * 1.35) * dt
  ride.sideSpeed += (steer * 42 - ride.sideSpeed * 4.2) * dt
  ride.along += ride.speed * dt
  ride.across += ride.sideSpeed * dt
  if (Math.abs(ride.across) > HALF - RADIUS) {
    ride.across = Math.sign(ride.across) * (HALF - RADIUS)
    ride.sideSpeed *= -0.45
  }
  if (ride.along < 2) {
    ride.along = 2
    ride.speed = Math.max(0, ride.speed)
  }
  if (ride.along > wall) {
    ride.along = wall
    ride.speed = Math.min(0, ride.speed * -0.3)
  }
}
export function bounce(ride: Ride, jump: boolean, dt: number) {
  if (jump && ride.height === 0) ride.climb = 9.5
  ride.climb -= 26 * dt
  ride.height = Math.max(0, ride.height + ride.climb * dt)
  if (ride.height === 0) ride.climb = Math.max(0, -ride.climb * 0.3 - 0.9)
}

/** What the page shows. `at` holds the distance of each stop. */
export function stateOf(
  ride: Ride,
  at: number[],
  length: number,
  won: Pick<JourneyState, 'collected' | 'helpers'>,
): JourneyState {
  const far = (stop: number) => Math.abs(at[stop]! - ride.along)
  const stop = at.reduce((best, _, i) => (far(i) < far(best) ? i : best), 0)
  const last = at.at(-1)!
  return {
    stop: far(stop) < 13 ? stop : -1,
    collected: [...won.collected],
    helpers: won.helpers,
    atGate: ride.along > last - 8 && !ride.opening,
    dusk: ride.opening,
    done: ride.opening && ride.along > last + 1,
    progress: ride.along / length,
  }
}
/** Two states with the same key look the same: the page is told once. */
export const keyOf = (state: JourneyState) =>
  `${state.stop}${state.collected.length}${state.helpers}${state.atGate}${state.dusk}${state.done}${Math.round(state.progress * 200)}`
