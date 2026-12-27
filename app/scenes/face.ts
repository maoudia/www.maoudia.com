// The movements of the assistant drawn by face-shader.ts. It looks, blinks, speaks with its lips, enjoys a stroke, and falls asleep when nobody moves.
export type Mood = 'idle' | 'wave' | 'think' | 'talk'
export type Place = 'eyes' | 'mouth' | 'top' | 'side' | 'hands'

/** The shape of the mouth for a letter: open, round, width. */
const LETTERS: Record<string, [number, number, number]> = {
  a: [0.62, 0, 1],
  e: [0.34, 0, 1.08],
  i: [0.2, 0, 1.18],
  y: [0.18, 0.4, 1],
  o: [0.42, 0.85, 1],
  u: [0.2, 1, 1],
  w: [0.16, 1, 1],
  m: [0, 0, 0.92],
  b: [0, 0, 0.92],
  p: [0, 0, 0.92],
  f: [0.07, 0, 1],
  v: [0.07, 0, 1],
  l: [0.26, 0, 1.02],
  r: [0.2, 0.35, 1],
  s: [0.1, 0, 1.12],
  t: [0.14, 0, 1.05],
}
export const letterShape = (letter: string): [number, number, number] => {
  const plain = letter.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  return LETTERS[plain] ?? (/\p{L}/u.test(plain) ? [0.16, 0, 1.03] : [0, 0, 1])
}

/** One step of a spring: the new place and the new speed. Cut in short steps, because a stiff spring explodes on a long one, and a sleeping face draws only 12 images a second. */
export function springStep(
  x: number,
  v: number,
  target: number,
  stiff: number,
  dt: number,
  damp: number,
): [number, number] {
  const parts = Math.max(1, Math.ceil(dt * stiff * 2))
  const short = dt / parts
  for (let i = 0; i < parts; i++) {
    v += ((target - x) * stiff * stiff - 2 * damp * stiff * v) * short
    x += v * short
  }
  return [x, v]
}

export interface FaceOptions {
  zoom?: number
  /** Seconds without a move before it sleeps. */ sleepy?: number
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
  const { FACE_VERTEX, FACE_FRAGMENT } = await import('./face-shader')
  const program = gl.createProgram()
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, FACE_VERTEX],
    [gl.FRAGMENT_SHADER, FACE_FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  // The graphics card compiles on its side. The page stays smooth in the meantime.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise((done) => setTimeout(done, 30))
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, 'at')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const places = new Map<string, WebGLUniformLocation | null>()
  const send = (name: string, ...values: number[]) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
    ;(gl as unknown as Record<string, (place: WebGLUniformLocation | null, list: number[]) => void>)[
      `uniform${values.length}fv`
    ]!(places.get(name)!, values)
  }

  // Each value follows its target like a spring, so that nothing starts or stops at once.
  const now: Record<string, number> = {}
  const speed: Record<string, number> = {}
  const spring = (name: string, target: number, stiff: number, dt: number, damp = 0.82) => {
    ;[now[name], speed[name]] = springStep(now[name] ?? target, speed[name] ?? 0, target, stiff, dt, damp)
    return now[name]
  }
  const eye = { x: 0, y: 0 }
  const clamp = (value: number) => Math.max(0, Math.min(1, value))
  let mood: Mood = 'idle'
  let since = 0
  let clock = 0
  let frame = 0
  let running = false
  let before = 0
  let blink = 2
  let twice = false
  let touched = 0
  let night = 0
  let joy = 0
  let wink = 0
  let shock = 0
  let pet = 0
  let round = 0
  let spoken: string[] = []
  let letter = 0
  let shape = letterShape('')
  let scale = Math.min(canvas.clientWidth < 160 ? 3 : 2, globalThis.devicePixelRatio || 1)
  let slow = 0
  let dart = { x: 0, y: 0, at: 0 }
  const sleepy = options.sleepy ?? 45
  const least = Math.min(1.5, scale)

  function draw(dt: number) {
    clock += dt
    const t = clock
    const age = t - since
    const calm = t - touched
    if (mood === 'wave' && age > 2.6) mood = 'idle'
    const asleep = calm > sleepy && mood === 'idle' && !spoken.length
    const on = (name: Mood) => Number(mood === name)
    joy *= Math.exp(-dt * 0.9)
    wink *= Math.exp(-dt * 1.6)
    shock *= Math.exp(-dt * 2)
    pet *= Math.exp(-dt * 0.8)
    // The eyes move by small jumps, the head follows later. While it thinks, they turn like a dial.
    if (t > dart.at)
      dart = { x: (Math.random() - 0.5) * 0.9, y: (Math.random() - 0.45) * 0.5, at: t + 0.7 + Math.random() * 2.6 }
    const free = calm > 4 ? 1 : 0.12
    const thinking = mood === 'think'
    const wantX = asleep ? 0 : thinking ? Math.cos(t * 3.4) * 0.75 : eye.x * (1 - free) + dart.x * free
    const wantY = asleep ? -0.3 : thinking ? 0.45 + Math.sin(t * 3.4) * 0.6 : eye.y * (1 - free) + dart.y * free
    const gx = spring('gx', wantX, 24, dt, 1)
    const gy = spring('gy', wantY, 24, dt, 1)
    const whole = spring('whole', round, 5.5, dt, 0.8)
    const yaw = spring('yaw', thinking ? 0.25 : wantX * 0.55, 7, dt) + Math.sin(t * 0.6) * 0.04 + whole
    const pitch = spring('pitch', wantY * 0.26 + shock * 0.12, 7, dt) + Math.sin(t * 0.8) * 0.025
    const roll =
      spring('roll', asleep ? 0.2 : on('think') * -0.13 + on('wave') * 0.1 + pet * 0.16, 6, dt) +
      Math.sin(t * 0.5) * 0.02

    // The lips read the text, letter by letter.
    letter -= dt
    if (letter <= 0) {
      const said = spoken.shift()
      letter = said && /[.!?,;:]/.test(said) ? 0.16 : 0.062
      shape = letterShape(said ?? '')
    }
    const talking = Number(spoken.length > 0)
    const laugh = Math.min(1, joy)
    const open = spring(
      'open',
      Math.max(
        shape[0] * 1.3,
        laugh * (0.7 + 0.25 * Math.sin(t * 17)),
        shock * 0.7,
        asleep ? 0.16 + 0.1 * Math.sin(t * 1.2) : 0,
      ),
      34,
      dt,
      0.95,
    )
    const o = spring('o', Math.max(shape[1], shock, Number(asleep)), 26, dt, 1)
    const shown = spring(
      'shown',
      Math.max(talking, laugh * 2, on('wave'), shock, Math.min(1, wink * 2), pet, Number(asleep)) > 0.12 ? 1 : 0,
      14,
      dt,
      1,
    )

    blink -= dt
    if (blink < 0) {
      twice = !twice && Math.random() < 0.25
      blink = twice ? 0.24 : 1.8 + Math.random() * 3.8
    }
    const shut = blink < 0.15 ? 1 - Math.abs(blink - 0.075) / 0.075 : 0
    const sleep = spring('sleep', Number(asleep), 5, dt, 1)
    const happy = spring('happy', Math.min(1, laugh * 1.5, 1) > 0.3 || pet > 0.3 ? 1 : 0, 16, dt, 0.9)
    const hop =
      on('wave') * Math.abs(Math.sin(age * 6)) * Math.max(0, 1 - age / 1.1) * 0.3 +
      laugh * Math.abs(Math.sin(t * 9)) * 0.07
    const float = Math.sin(t * (asleep ? 1 : 1.6)) * 0.045
    const up = spring('up', hop + shock * 0.12, 22, dt, 0.7)
    const press = spring('press', shock * -0.08 + pet * 0.06, 14, dt, 0.35) - (speed.up ?? 0) * 0.025

    send('size', canvas.width, canvas.height)
    send('time', t)
    send('night', night)
    send('zoom', options.zoom ?? 1)
    send('turn', yaw, pitch + talking * Math.sin(t * 5.3) * 0.02, roll + talking * Math.sin(t * 2.7) * 0.03)
    send('gaze', gx, gy)
    send(
      'eyes',
      clamp(Math.max(shut, sleep)),
      clamp(Math.max(shut, sleep, Math.min(1, wink * 1.6))),
      clamp(happy),
      clamp(shock * 1.2),
    )
    send('mouth', clamp(shown), Math.max(0, open), clamp(o), 1 + laugh * 0.4)
    send(
      'body',
      up + float,
      Math.max(-0.12, Math.min(0.12, press)),
      spring('hand', on('wave'), 8, dt, 0.7),
      Math.sin(t * 9.5) * 1.1,
    )
    send('mood', spring('hold', on('think'), 7, dt, 0.8), clamp(laugh + pet))
    gl!.viewport(0, 0, canvas.width, canvas.height)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    return asleep
  }
  function size() {
    const width = Math.max(1, Math.round(canvas.clientWidth * scale))
    const height = Math.max(1, Math.round(canvas.clientHeight * scale))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
  }
  let dozing = false
  function tick(time: number) {
    frame = running ? requestAnimationFrame(tick) : 0
    const gap = time - before
    if (dozing && gap < 80) return
    before = time
    const long = !dozing && gap > 40 && gap < 200
    slow = Math.max(0, slow + (long ? 1 : -0.5))
    // A slow machine gets fewer pixels rather than fewer images, but never big squares. A phone that saves its battery draws 30 images a second: that is not slow.
    if (slow > 24 && scale > least) {
      scale = Math.max(least, scale * 0.8)
      slow = 0
    }
    size()
    dozing = draw(Math.min(0.045, gap / 1000))
  }
  const hush = () => {
    spoken = []
  }
  const wake = () => {
    if (clock - touched > sleepy) {
      shock = Math.max(shock, 0.75)
      blink = 0.3
    }
    touched = clock
    dozing = false
  }
  size()
  draw(0.016)
  const face = {
    /** Where the pointer is, from -1 to 1, y up. */
    watch(x: number, y: number) {
      wake()
      eye.x = Math.max(-1, Math.min(1, x))
      eye.y = Math.max(-1, Math.min(1, y))
    },
    act(next: Mood) {
      wake()
      mood = next
      since = clock
    },
    /** Moves the lips on a text. More text can follow while it speaks. */
    say(value: string) {
      wake()
      spoken.push(...value.slice(0, 900))
    },
    hush,
    /** How much of the text is still to be said. */
    left: () => spoken.length,
    poke(place: Place) {
      wake()
      if (place === 'eyes') {
        shock = 1
        blink = 0.15
      } else if (place === 'top') pet = 1
      else if (place === 'mouth') joy = 1.4
      else if (place === 'hands') {
        mood = 'wave'
        since = clock
      } else {
        round += 2 * Math.PI
        joy = 0.7
      }
    },
    stroke() {
      wake()
      pet = Math.min(1.1, pet + 0.08)
    },
    /** Closes its eyes now. */
    nap() {
      hush()
      mood = 'idle'
      touched = clock - sleepy - 1
    },
    /** A full turn, for good news. */
    cheer() {
      wake()
      joy = 1.4
      round += 2 * Math.PI
    },
    wink() {
      wake()
      wink = 1.1
    },
    dress(value: boolean) {
      night = Number(value)
    },
    /** One image of a given moment, for a machine that keeps still. */
    still() {
      size()
      for (let i = 0; i < 60; i++) draw(0.03)
    },
    run(value: boolean) {
      if (value === running) return
      running = value
      if (value) {
        before = performance.now()
        frame = requestAnimationFrame(tick)
      } else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    },
    destroy() {
      running = false
      cancelAnimationFrame(frame)
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
  return face
}
export type Face = NonNullable<Awaited<ReturnType<typeof createFace>>>
/** What is under a point of the picture, x and y from 0 to 1. */
export function placeAt(x: number, y: number): Place {
  const across = (x - 0.5) / 0.35
  const up = (0.456 - y) / 0.3125
  if (Math.hypot(across, up) > 1) return 'hands'
  if (up > 0.6) return 'top'
  if (Math.abs(across) < 0.72 && up > -0.52) return up > -0.12 ? 'eyes' : 'mouth'
  return 'side'
}
