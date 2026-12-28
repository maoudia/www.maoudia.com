// What the assistant feels at one moment, and what wakes it up. No drawing here.
export type Mood = 'idle' | 'wave' | 'think' | 'talk'
export type Place = 'eyes' | 'mouth' | 'top' | 'side' | 'hands'

/** What is under a point of the picture, x and y from 0 to 1. */
export function placeAt(x: number, y: number): Place {
  const across = (x - 0.5) / 0.35
  const up = (0.456 - y) / 0.3125
  if (Math.hypot(across, up) > 1) return 'hands'
  if (up > 0.6) return 'top'
  if (Math.abs(across) < 0.72 && up > -0.52) return up > -0.12 ? 'eyes' : 'mouth'
  return 'side'
}

const FULL_TURN = 2 * Math.PI
/** Between two blinks, in seconds: at random, and sometimes two in a row. */
function nextBlink(twice: boolean) {
  return twice ? 0.24 : 1.8 + Math.random() * 3.8
}

/** `sleepy` is the time without a move before it sleeps, in seconds. */
export function createFeelings(sleepy: number) {
  const feelings = {
    mood: 'idle' as Mood,
    /** The time of the face, when this mood started, and when somebody last moved. */
    clock: 0,
    since: 0,
    touched: 0,
    // Each of these goes up at once, then fades.
    joy: 0,
    wink: 0,
    shock: 0,
    pet: 0,
    /** The full turns so far, in radians. */
    round: 0,
    /** The time to the next blink. */
    blink: 2,
    twice: false,
  }
  function act(mood: Mood) {
    feelings.mood = mood
    feelings.since = feelings.clock
  }
  function startle() {
    feelings.shock = 1
    feelings.blink = 0.15
  }
  function spin(joy: number) {
    feelings.joy = joy
    feelings.round += FULL_TURN
  }
  const touches: Record<Place, () => void> = {
    eyes: startle,
    top: () => {
      feelings.pet = 1
    },
    mouth: () => {
      feelings.joy = 1.4
    },
    hands: () => act('wave'),
    side: () => spin(0.7),
  }
  return {
    feelings,
    act,
    touch: (place: Place) => touches[place](),
    cheer: () => spin(1.4),
    /** Somebody moved. A face that slept has a start. */
    wake() {
      if (feelings.clock - feelings.touched > sleepy) {
        feelings.shock = Math.max(feelings.shock, 0.75)
        feelings.blink = 0.3
      }
      feelings.touched = feelings.clock
    },
    nap() {
      feelings.mood = 'idle'
      feelings.touched = feelings.clock - sleepy - 1
    },
    /** `dt` seconds later. */
    pass(dt: number) {
      feelings.clock += dt
      if (feelings.mood === 'wave' && feelings.clock - feelings.since > 2.6) feelings.mood = 'idle'
      feelings.joy *= Math.exp(-dt * 0.9)
      feelings.wink *= Math.exp(-dt * 1.6)
      feelings.shock *= Math.exp(-dt * 2)
      feelings.pet *= Math.exp(-dt * 0.8)
    },
    asleep: (speaks: boolean) => feelings.clock - feelings.touched > sleepy && feelings.mood === 'idle' && !speaks,
    /** How much the eyes are shut by a blink, from 0 to 1. */
    lids(dt: number) {
      feelings.blink -= dt
      if (feelings.blink < 0) {
        feelings.twice = !feelings.twice && Math.random() < 0.25
        feelings.blink = nextBlink(feelings.twice)
      }
      return feelings.blink < 0.15 ? 1 - Math.abs(feelings.blink - 0.075) / 0.075 : 0
    },
  }
}
export type Feelings = ReturnType<typeof createFeelings>['feelings']
