// Agents send changes to production through three safeguards. The rates are made up.
/** Where the three safeguards stand on the road, from 0 to 1, and the share of faults each one sees. */
export const GATES_AT = [0.3, 0.5, 0.7]
const CATCH = [0.6, 0.85, 0.75]
export const LANES = 5
const START = 0.1
const PRODUCTION = 0.9
const FAULTY = 0.45

interface Change {
  x: number
  lane: number
  bad: boolean
  /** On its way back to the agent. */
  back: boolean
  speed: number
  /** The safeguards already behind it. */
  passed: number
}

/** The line of deliveries. `gates` says which safeguards are on, and is read at each step. */
export function createDeliveries(gates: boolean[], dice: () => number = Math.random) {
  let rest = Array.from({ length: LANES }, (_, i) => i * 0.25)
  const line = { changes: [] as Change[], sound: 0, broken: 0, alarm: 0 }

  function send(seconds: number) {
    rest = rest.map((left, lane) => {
      if (left > seconds) return left - seconds
      const bad = dice() < FAULTY
      line.changes.push({ x: START, lane, bad, back: false, speed: 0.13 + dice() * 0.05, passed: 0 })
      return 1 + dice() * 0.9
    })
  }
  /** The first safeguard corrects a fault on the spot. The others send it back. */
  function inspect(change: Change, gate: number) {
    if (!gates[gate] || !change.bad || dice() > CATCH[gate]!) return
    if (gate === 0) change.bad = false
    else change.back = true
  }
  function move(change: Change, seconds: number) {
    change.x += change.speed * seconds * (change.back ? -1.6 : 1)
    // The agent gets it back, fixes it and sends it again.
    if (change.back && change.x <= START) Object.assign(change, { back: false, bad: false, passed: 0 })
    while (!change.back && change.passed < GATES_AT.length && change.x >= GATES_AT[change.passed]! - 0.012)
      inspect(change, change.passed++)
  }
  function ship({ bad }: Change) {
    if (bad) {
      line.broken++
      line.alarm = 0.5
    } else line.sound++
  }
  return {
    line,
    step(seconds: number) {
      line.alarm = Math.max(0, line.alarm - seconds)
      send(seconds)
      for (const change of line.changes) move(change, seconds)
      line.changes.filter(({ x }) => x >= PRODUCTION).forEach(ship)
      line.changes = line.changes.filter(({ x }) => x < PRODUCTION)
    },
    /** Counts again from zero. What is on the road goes on. */
    recount() {
      line.sound = line.broken = 0
    },
  }
}
export type Deliveries = ReturnType<typeof createDeliveries>['line']
