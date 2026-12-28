// The pose of the assistant at one moment: its feelings, its eyes and its lips become the numbers that face-shader.ts reads.
import type { createLips } from './lips'
import type { createFeelings, Feelings } from './moods'
import { createSprings, type Springs } from './spring.ts'

interface Moment extends Feelings {
  asleep: boolean
  waves: number
  thinks: number
  talks: number
  /** Joy, but never more than 1. */
  laugh: number
}
const share = (value: number) => Math.max(0, Math.min(1, value))

/** The eyes move by small jumps, more when nobody moves the pointer. While it thinks, they turn like a dial. */
function createGaze(eye: { x: number; y: number }) {
  let dart = { x: 0, y: 0, at: 0 }
  return ({ clock, touched, asleep, mood }: Moment) => {
    if (clock > dart.at)
      dart = { x: (Math.random() - 0.5) * 0.9, y: (Math.random() - 0.45) * 0.5, at: clock + 0.7 + Math.random() * 2.6 }
    if (asleep) return { x: 0, y: -0.3 }
    if (mood === 'think') return { x: Math.cos(clock * 3.4) * 0.75, y: 0.45 + Math.sin(clock * 3.4) * 0.6 }
    const free = clock - touched > 4 ? 1 : 0.12
    return { x: eye.x * (1 - free) + dart.x * free, y: eye.y * (1 - free) + dart.y * free }
  }
}

/** The head follows the eyes, later. */
function headAt(moment: Moment, { pull }: Springs, want: { x: number; y: number }) {
  const { clock, thinks, talks, shock, asleep, waves, pet, round } = moment
  const whole = pull('whole', round, 5.5, 0.8)
  const yaw = pull('yaw', thinks ? 0.25 : want.x * 0.55, 7) + Math.sin(clock * 0.6) * 0.04 + whole
  const pitch = pull('pitch', want.y * 0.26 + shock * 0.12, 7) + Math.sin(clock * 0.8) * 0.025
  const lean = asleep ? 0.2 : thinks * -0.13 + waves * 0.1 + pet * 0.16
  const roll = pull('roll', lean, 6) + Math.sin(clock * 0.5) * 0.02
  return [yaw, pitch + talks * Math.sin(clock * 5.3) * 0.02, roll + talks * Math.sin(clock * 2.7) * 0.03]
}

function eyesAt({ asleep, laugh, pet, wink, shock }: Moment, { pull }: Springs, lids: number) {
  const shut = Math.max(lids, pull('sleep', Number(asleep), 5, 1))
  const happy = pull('happy', laugh * 1.5 > 0.3 || pet > 0.3 ? 1 : 0, 16, 0.9)
  return [share(shut), share(Math.max(shut, Math.min(1, wink * 1.6))), share(happy), share(shock * 1.2)]
}

function mouthAt(moment: Moment, { pull }: Springs, [open, round]: [number, number, number]) {
  const { clock, laugh, shock, asleep, talks, waves, wink, pet } = moment
  const breath = asleep ? 0.16 + 0.1 * Math.sin(clock * 1.2) : 0
  const wide = Math.max(open * 1.3, laugh * (0.7 + 0.25 * Math.sin(clock * 17)), shock * 0.7, breath)
  const used = Math.max(talks, laugh * 2, waves, shock, Math.min(1, wink * 2), pet, Number(asleep)) > 0.12
  return [
    share(pull('shown', used ? 1 : 0, 14, 1)),
    Math.max(0, pull('open', wide, 34, 0.95)),
    share(pull('o', Math.max(round, shock, Number(asleep)), 26, 1)),
    1 + laugh * 0.4,
  ]
}

function bodyAt({ clock, since, waves, laugh, asleep, shock, pet }: Moment, { pull, speedOf }: Springs) {
  const age = clock - since
  const hop =
    waves * Math.abs(Math.sin(age * 6)) * Math.max(0, 1 - age / 1.1) * 0.3 +
    laugh * Math.abs(Math.sin(clock * 9)) * 0.07
  const float = Math.sin(clock * (asleep ? 1 : 1.6)) * 0.045
  const up = pull('up', hop + shock * 0.12, 22, 0.7)
  const press = pull('press', shock * -0.08 + pet * 0.06, 14, 0.35) - speedOf('up') * 0.025
  return [up + float, Math.max(-0.12, Math.min(0.12, press)), pull('hand', waves, 8, 0.7), Math.sin(clock * 9.5) * 1.1]
}

interface Soul {
  heart: ReturnType<typeof createFeelings>
  lips: ReturnType<typeof createLips>
  /** Where the pointer is. */
  eye: { x: number; y: number }
}
export function createPose({ heart, lips, eye }: Soul) {
  const springs = createSprings()
  const gazeAt = createGaze(eye)
  /** The pose `dt` seconds later. */
  return (dt: number) => {
    const { feelings } = heart
    springs.start(dt)
    heart.pass(dt)
    const asleep = heart.asleep(lips.left() > 0)
    const shape = lips.read(dt)
    const moment: Moment = {
      ...feelings,
      asleep,
      waves: Number(feelings.mood === 'wave'),
      thinks: Number(feelings.mood === 'think'),
      talks: Number(lips.left() > 0),
      laugh: Math.min(1, feelings.joy),
    }
    const want = gazeAt(moment)
    return {
      asleep,
      values: {
        time: [moment.clock],
        turn: headAt(moment, springs, want),
        gaze: [springs.pull('gx', want.x, 24, 1), springs.pull('gy', want.y, 24, 1)],
        eyes: eyesAt(moment, springs, heart.lids(dt)),
        mouth: mouthAt(moment, springs, shape),
        body: bodyAt(moment, springs),
        mood: [springs.pull('hold', moment.thinks, 7, 0.8), share(moment.laugh + moment.pet)],
      },
    }
  }
}
