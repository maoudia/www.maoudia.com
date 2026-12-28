// What the page asks the factory to do, one step after the other.
import type { Clock } from './clock'
import { screenOf } from './cubes'
import { stationX } from './layout'
import type { FactoryState } from './state'

export type Station = 0 | 1 | 2 | 3 | 4 | 5 | 6
const CALM = '#8fa3c7'
const RED = '#e5484d'
const GREEN = '#30a46c'

interface Stage {
  state: FactoryState
  clock: Clock
  draw: (dt: number) => void
  still: () => boolean
  /** The colour of the lights of the line. */
  tint: (color: string) => void
}

/** Rolls to a station, and wakes it up. */
function createRide({ state, clock, draw, still }: Stage) {
  return (station: Station, seconds = 1.4) => {
    const to = stationX(station)
    state.busy = -1
    if (still()) {
      state.x = to
      state.busy = station
      draw(0)
      return Promise.resolve()
    }
    return new Promise<void>((done) => {
      const arrive = () => {
        state.busy = station
        done()
      }
      state.ride = { from: state.x, to, done: 0, seconds, arrive }
      clock.wake()
    })
  }
}

export function createStory(stage: Stage) {
  const { state, clock, draw, still, tint } = stage
  const { rest, wake } = clock
  return {
    begin(id: string) {
      state.screen = screenOf(id)
      state.stage = 'idea'
      state.built = state.target = state.away = 0
      state.fault = state.safe = false
      state.x = state.eye = stationX(0)
      state.busy = 0
      tint(CALM)
      wake()
      draw(0)
    },
    go: createRide(stage),
    write() {
      state.stage = 'page'
      state.glad = 0.6
      wake()
      draw(0)
    },
    /** The agents assemble the app. `broken` leaves one fault in it. */
    async build(broken: boolean) {
      state.stage = 'app'
      state.built = 0
      state.target = 1
      state.fault = broken
      wake()
      await rest(2.2)
    },
    async test() {
      tint(CALM)
      wake()
      await rest(0.9)
      tint(state.fault ? RED : GREEN)
      state.glad = state.fault ? 1 : 0.3
      await rest(0.9)
      return !state.fault
    },
    async repair() {
      await rest(0.8)
      state.fault = false
      state.glad = 0.5
      await rest(0.6)
    },
    async protect() {
      await rest(0.8)
      state.safe = true
      state.glad = 0.4
      await rest(0.7)
    },
    async launch() {
      await rest(0.5)
      if (still()) {
        state.away = 1
        draw(0)
        return
      }
      state.away = 0.001
      wake()
      await rest(1.9)
    },
  }
}
