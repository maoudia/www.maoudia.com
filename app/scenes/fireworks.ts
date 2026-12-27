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
} from 'three'

const SHELLS = 12
const SPARKS = 190
const WIDE = 30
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

/** `at` is the middle of the sentence. The group looks at the viewer by itself. */
export function createFinale(lines: string[]) {
  const group = new Group()
  const palette = ['#ff8a3d', '#5da2ff', '#ffffff', '#ffd08a'].map((color) => new Color(color))
  const letters = write(lines)
  const start: number[] = []
  const color: number[] = []
  const dice: number[] = []
  letters.forEach((_, i) => {
    const turn = Math.random() * Math.PI * 2
    const far = 4 + Math.random() * 9
    start.push(Math.cos(turn) * far, -13, Math.sin(turn) * far)
    dice.push(Math.random())
    color.push(...palette[i % 4 === 0 ? (i % 8 ? 1 : 0) : 2]!.toArray())
  })
  const sky = new BufferGeometry().setFromPoints(letters)
  sky.setAttribute('start', new Float32BufferAttribute(start, 3))
  sky.setAttribute('tint', new Float32BufferAttribute(color, 3))
  sky.setAttribute('dice', new Float32BufferAttribute(dice, 1))
  const look = { form: { value: 0 }, time: { value: 0 }, size: { value: 1 } }
  const drones = new Points(
    sky,
    new ShaderMaterial({
      uniforms: look,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fragmentShader: dots(0.7),
      vertexShader: `
    attribute vec3 start, tint; attribute float dice; uniform float form, time, size; varying vec3 vColor; varying float vAlpha;
    void main() {
      float t = clamp(form * 1.7 - dice * 0.7, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);
      vec3 p = mix(start, position, t); float loose = sin(t * 3.14159);
      p.x += sin(t * 9.0 + dice * 20.0) * loose * 2.6; p.z += cos(t * 7.0 + dice * 20.0) * loose * 2.6;
      p += vec3(sin(time * 1.1 + dice * 40.0), cos(time * 1.3 + dice * 60.0), 0.0) * 0.05;
      vColor = tint; vAlpha = smoothstep(0.0, 0.08, form) * (0.8 + 0.2 * sin(time * 3.0 + dice * 50.0));
      vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view; gl_PointSize = size * 0.52 / -view.z;
    }`,
    }),
  )
  const way: number[] = []
  const shell: number[] = []
  for (let s = 0; s < SHELLS; s++)
    for (let i = 0; i < SPARKS; i++) {
      const y = 1 - ((i + 0.5) / SPARKS) * 2
      const r = Math.sqrt(1 - y * y)
      const a = i * 2.39996
      const power = 0.82 + Math.random() * 0.3
      way.push(Math.cos(a) * r * power, y * power, Math.sin(a) * r * power)
      shell.push(s)
    }
  const burst = new BufferGeometry()
  burst.setAttribute('position', new Float32BufferAttribute(way, 3))
  burst.setAttribute('shell', new Float32BufferAttribute(shell, 1))
  const from = Array.from({ length: SHELLS }, () => new Vector3())
  const age = Array.from({ length: SHELLS }, (_, i) => -0.5 - i * 0.32)
  const tints = Array.from({ length: SHELLS }, () => new Color())
  const wide = Array.from({ length: SHELLS }, () => 8)
  const launch = (i: number) => {
    from[i]!.set((Math.random() - 0.5) * 46, 3 + Math.random() * 11, -8 - Math.random() * 12)
    tints[i]!.copy(palette[Math.floor(Math.random() * 4)]!)
    wide[i] = 6 + Math.random() * 5
  }
  for (let i = 0; i < SHELLS; i++) launch(i)
  const fire = new Points(
    burst,
    new ShaderMaterial({
      uniforms: {
        from: { value: from },
        age: { value: age },
        tints: { value: tints },
        wide: { value: wide },
        size: look.size,
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fragmentShader: dots(0.75),
      vertexShader: `
    attribute float shell; uniform vec3 from[${SHELLS}]; uniform vec3 tints[${SHELLS}]; uniform float age[${SHELLS}]; uniform float wide[${SHELLS}]; uniform float size; varying vec3 vColor; varying float vAlpha;
    void main() {
      int i = int(shell + 0.5); float t = age[i]; vec3 p = from[i];
      // It climbs as a short tail, then opens, slows down and falls.
      if (t < 0.0) { p.y += t * 26.0 - fract(position.x * 7.0) * 1.6; vAlpha = step(-0.9, t) * 0.35; }
      else { p += position * wide[i] * (1.0 - exp(-t * 2.6)); p.y -= t * t * 1.5; vAlpha = smoothstep(2.3, 0.6, t) * 1.25; }
      vColor = mix(vec3(1.0), tints[i], smoothstep(0.0, 0.35, t));
      vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view; gl_PointSize = size * (t < 0.0 ? 0.42 : 0.62 + 0.5 * smoothstep(0.5, 0.0, t)) / -view.z;
    }`,
    }),
  )
  drones.frustumCulled = fire.frustumCulled = false
  group.add(fire, drones)
  group.visible = false
  return {
    group,
    /** `quiet` shows the sentence at once, with no fireworks. */
    draw(dt: number, time: number, pixels: number, quiet: boolean) {
      look.size.value = pixels
      look.time.value = quiet ? 0 : time
      look.form.value = quiet ? 1 : Math.min(1, look.form.value + dt / 3.4)
      fire.visible = !quiet
      if (!quiet)
        age.forEach((_, i) => {
          age[i]! += dt
          if (age[i]! > 2.4) {
            launch(i)
            age[i] = -0.9 - Math.random() * 1.4
          }
        })
    },
    /** Everything goes up at once. */
    again() {
      age.forEach((_, i) => {
        launch(i)
        age[i] = -0.6 - i * 0.12
      })
    },
  }
}
