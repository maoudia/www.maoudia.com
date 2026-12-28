// The finale of the road: lights rise and write a sentence in the sky, and fireworks open behind it.
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Points,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from 'three'

const SHELLS = 12
const SPARKS = 190
const WIDE = 30
const PALETTE = ['#ff8a3d', '#5da2ff', '#ffffff', '#ffd08a'].map((color) => new Color(color))
const dots = (glow: number) => `
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float far = length(gl_PointCoord - 0.5) * 2.0;
    if (far > 1.0) discard;
    gl_FragColor = vec4(vColor, vAlpha * (smoothstep(1.0, 0.0, far) * ${glow.toFixed(2)} + smoothstep(0.45, 0.2, far)));
    #include <colorspace_fragment>
  }`

/** The places of the letters, in units, centred on 0. */
function write(lines: string[]) {
  const board = document.createElement('canvas')
  const pen = board.getContext('2d', { willReadFrequently: true })!
  const step = 7
  board.width = 1200
  board.height = lines.length * 210
  pen.font = '700 168px "Mona Sans Variable", sans-serif'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  const room = Math.min(1, 1160 / Math.max(...lines.map((line) => pen.measureText(line).width)))
  pen.setTransform(room, 0, 0, room, 600 * (1 - room), (board.height / 2) * (1 - room))
  lines.forEach((line, i) => pen.fillText(line, 600, i * 210 + 105))
  const { data } = pen.getImageData(0, 0, board.width, board.height)
  const found: Vector3[] = []
  for (let y = 0; y < board.height; y += step)
    for (let x = 0; x < board.width; x += step)
      if (data[(y * board.width + x) * 4 + 3]! > 130)
        found.push(
          new Vector3(
            (x / board.width - 0.5) * WIDE,
            ((0.5 - y / board.height) * WIDE * board.height) / board.width,
            0,
          ),
        )
  return found
}

/** Points of light that add up on the sky. */
function lights(shape: BufferGeometry, uniforms: Record<string, IUniform>, vertexShader: string, glow: number) {
  const points = new Points(
    shape,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fragmentShader: dots(glow),
      vertexShader,
    }),
  )
  points.frustumCulled = false
  return points
}

/** Most letters are white, with one orange or blue light out of four. */
function tintOf(i: number) {
  if (i % 4) return PALETTE[2]!
  return PALETTE[i % 8 ? 1 : 0]!
}
/** The lights of the sentence: each one starts on the ground and flies to its place. */
function letterShape(lines: string[]) {
  const letters = write(lines)
  const start: number[] = []
  const color: number[] = []
  const dice: number[] = []
  letters.forEach((_, i) => {
    const turn = Math.random() * Math.PI * 2
    const far = 4 + Math.random() * 9
    start.push(Math.cos(turn) * far, -13, Math.sin(turn) * far)
    dice.push(Math.random())
    color.push(...tintOf(i).toArray())
  })
  const shape = new BufferGeometry().setFromPoints(letters)
  shape.setAttribute('start', new Float32BufferAttribute(start, 3))
  shape.setAttribute('tint', new Float32BufferAttribute(color, 3))
  shape.setAttribute('dice', new Float32BufferAttribute(dice, 1))
  return shape
}
const LETTERS_SHADER = `
    attribute vec3 start, tint; attribute float dice; uniform float form, time, size; varying vec3 vColor; varying float vAlpha;
    void main() {
      float t = clamp(form * 1.7 - dice * 0.7, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);
      vec3 p = mix(start, position, t); float loose = sin(t * 3.14159);
      p.x += sin(t * 9.0 + dice * 20.0) * loose * 2.6; p.z += cos(t * 7.0 + dice * 20.0) * loose * 2.6;
      p += vec3(sin(time * 1.1 + dice * 40.0), cos(time * 1.3 + dice * 60.0), 0.0) * 0.05;
      vColor = tint; vAlpha = smoothstep(0.0, 0.08, form) * (0.8 + 0.2 * sin(time * 3.0 + dice * 50.0));
      vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view; gl_PointSize = size * 0.52 / -view.z;
    }`

/** The way of each spark, for all the shells. */
function sparkShape() {
  const way: number[] = []
  const shell: number[] = []
  for (let s = 0; s < SHELLS; s++)
    for (let i = 0; i < SPARKS; i++) {
      const y = 1 - ((i + 0.5) / SPARKS) * 2
      const r = Math.sqrt(1 - y * y)
      const turn = i * 2.39996
      const power = 0.82 + Math.random() * 0.3
      way.push(Math.cos(turn) * r * power, y * power, Math.sin(turn) * r * power)
      shell.push(s)
    }
  const shape = new BufferGeometry()
  shape.setAttribute('position', new Float32BufferAttribute(way, 3))
  shape.setAttribute('shell', new Float32BufferAttribute(shell, 1))
  return shape
}
const SPARKS_SHADER = `
    attribute float shell; uniform vec3 from[${SHELLS}]; uniform vec3 tints[${SHELLS}]; uniform float age[${SHELLS}]; uniform float wide[${SHELLS}]; uniform float size; varying vec3 vColor; varying float vAlpha;
    void main() {
      int i = int(shell + 0.5); float t = age[i]; vec3 p = from[i];
      // It climbs as a short tail, then opens, slows down and falls.
      if (t < 0.0) { p.y += t * 26.0 - fract(position.x * 7.0) * 1.6; vAlpha = step(-0.9, t) * 0.35; }
      else { p += position * wide[i] * (1.0 - exp(-t * 2.6)); p.y -= t * t * 1.5; vAlpha = smoothstep(2.3, 0.6, t) * 1.25; }
      vColor = mix(vec3(1.0), tints[i], smoothstep(0.0, 0.35, t));
      vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view; gl_PointSize = size * (t < 0.0 ? 0.42 : 0.62 + 0.5 * smoothstep(0.5, 0.0, t)) / -view.z;
    }`

function createFireworks(size: IUniform<number>) {
  const shape = sparkShape()
  const shells = Array.from({ length: SHELLS }, (_, i) => i)
  const from = shells.map(() => new Vector3())
  const age = shells.map((i) => -0.5 - i * 0.32)
  const tints = shells.map(() => new Color())
  const wide = shells.map(() => 8)
  const launch = (i: number) => {
    from[i]!.set((Math.random() - 0.5) * 46, 3 + Math.random() * 11, -8 - Math.random() * 12)
    tints[i]!.copy(PALETTE[Math.floor(Math.random() * 4)]!)
    wide[i] = 6 + Math.random() * 5
  }
  shells.forEach(launch)
  const uniforms = { from: { value: from }, age: { value: age }, tints: { value: tints }, wide: { value: wide }, size }
  return {
    points: lights(shape, uniforms, SPARKS_SHADER, 0.75),
    draw(dt: number) {
      for (const i of shells) {
        age[i]! += dt
        if (age[i]! <= 2.4) continue
        launch(i)
        age[i] = -0.9 - Math.random() * 1.4
      }
    },
    /** Everything goes up at once. */
    again() {
      for (const i of shells) {
        launch(i)
        age[i] = -0.6 - i * 0.12
      }
    },
  }
}

/** The group is centred on the middle of the sentence. */
export function createFinale(lines: string[]) {
  const look = { form: { value: 0 }, time: { value: 0 }, size: { value: 1 } }
  const drones = lights(letterShape(lines), look, LETTERS_SHADER, 0.7)
  const fireworks = createFireworks(look.size)
  const group = new Group()
  group.add(fireworks.points, drones)
  group.visible = false
  return {
    group,
    /** `quiet` shows the sentence at once, with no fireworks. */
    draw(dt: number, time: number, pixels: number, quiet: boolean) {
      look.size.value = pixels
      look.time.value = quiet ? 0 : time
      look.form.value = quiet ? 1 : Math.min(1, look.form.value + dt / 3.4)
      fireworks.points.visible = !quiet
      if (!quiet) fireworks.draw(dt)
    },
    again: fireworks.again,
  }
}
