// The movements of the assistant drawn by face-shader.ts. It looks, blinks, speaks with its lips, enjoys a stroke, and falls asleep when nobody moves.
import { createLips } from './face/lips.ts'
import { createFeelings, type Mood, type Place } from './face/moods.ts'
import { createPose } from './face/pose.ts'
import { createScreen } from './face/screen.ts'

export { letterShape } from './face/lips.ts'
export { placeAt, type Mood, type Place } from './face/moods.ts'
export { springStep } from './face/spring.ts'

export interface FaceOptions {
  zoom?: number
  /** Seconds without a move before it sleeps. */
  sleepy?: number
}

/** Draws while it runs, and saves images when it sleeps. `draw` tells if it does. */
function createFrames(screen: ReturnType<typeof createScreen>, draw: (dt: number) => boolean) {
  let frame = 0
  let running = false
  let before = 0
  let dozing = false
  function tick(time: number) {
    frame = running ? requestAnimationFrame(tick) : 0
    const gap = time - before
    if (dozing && gap < 80) return
    before = time
    screen.count(!dozing && gap > 40 && gap < 200)
    screen.fit()
    dozing = draw(Math.min(0.045, gap / 1000))
  }
  return {
    rouse() {
      dozing = false
    },
    run(value: boolean) {
      if (value === running) return
      running = value
      if (value) {
        before = performance.now()
        frame = requestAnimationFrame(tick)
        return
      }
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}

/** Nothing on a machine that would draw it in software: the picture stays. */
export async function createFace(canvas: HTMLCanvasElement, options: FaceOptions = {}) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    failIfMajorPerformanceCaveat: true,
  })
  if (!gl) return
  const { createProgram } = await import('./face/program')
  const program = await createProgram(gl)
  if (!program) return

  const eye = { x: 0, y: 0 }
  const heart = createFeelings(options.sleepy ?? 45)
  const lips = createLips()
  const poseAfter = createPose({ heart, lips, eye })
  const screen = createScreen(canvas)
  const zoom = options.zoom ?? 1
  let night = 0
  const draw = (dt: number) => {
    const { asleep, values } = poseAfter(dt)
    program.draw(canvas.width, canvas.height, { ...values, night: [night], zoom: [zoom] })
    return asleep
  }
  const { run, rouse } = createFrames(screen, draw)
  const wake = () => {
    heart.wake()
    rouse()
  }
  screen.fit()
  draw(0.016)
  return {
    /** Where the pointer is, from -1 to 1, y up. */
    watch(x: number, y: number) {
      wake()
      eye.x = Math.max(-1, Math.min(1, x))
      eye.y = Math.max(-1, Math.min(1, y))
    },
    act(next: Mood) {
      wake()
      heart.act(next)
    },
    /** Moves the lips on a text. More text can follow while it speaks. */
    say(value: string) {
      wake()
      lips.say(value)
    },
    hush: lips.hush,
    /** How much of the text is still to be said. */
    left: lips.left,
    poke(place: Place) {
      wake()
      heart.touch(place)
    },
    stroke() {
      wake()
      heart.feelings.pet = Math.min(1.1, heart.feelings.pet + 0.08)
    },
    /** Closes its eyes now. */
    nap() {
      lips.hush()
      heart.nap()
    },
    /** A full turn, for good news. */
    cheer() {
      wake()
      heart.cheer()
    },
    wink() {
      wake()
      heart.feelings.wink = 1.1
    },
    dress(value: boolean) {
      night = Number(value)
    },
    /** One image of a given moment, for a machine that keeps still. */
    still() {
      screen.fit()
      for (let i = 0; i < 60; i++) draw(0.03)
    },
    run,
    destroy() {
      run(false)
      program.destroy()
    },
  }
}
export type Face = NonNullable<Awaited<ReturnType<typeof createFace>>>
