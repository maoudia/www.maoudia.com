// What the hero and the journey share: a renderer lit by the look of the site.
import {
  BackSide,
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three'

/** Reads any CSS color, whatever its notation, as three.js needs it. */
const pen = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  return canvas.getContext('2d', { willReadFrequently: true })!
}
let probe: CanvasRenderingContext2D | undefined
export function cssColor(name: string) {
  probe ??= pen()
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888'
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return new Color().setRGB(r! / 255, g! / 255, b! / 255, SRGBColorSpace)
}
export function sunDirection() {
  const css = getComputedStyle(document.documentElement)
  return new Vector3(
    Number(css.getPropertyValue('--sx')) || 0,
    -(Number(css.getPropertyValue('--sy')) || -1),
    0.75,
  ).normalize()
}

/** A WebGL renderer, or nothing on a machine that would draw it in software. */
export function createRenderer(canvas: HTMLCanvasElement) {
  const options = { canvas, antialias: true, alpha: true, powerPreference: 'high-performance' as const }
  const context = canvas.getContext('webgl2', { ...options, failIfMajorPerformanceCaveat: true })
  if (!context) return
  const renderer = new WebGLRenderer({ ...options, context })
  renderer.toneMapping = NoToneMapping
  return renderer
}

/** The light of the current sky, as reflections. */
export function skyLight(renderer: WebGLRenderer): Texture {
  const scene = new Scene()
  scene.background = cssColor('--ground')
  const sun = sunDirection()
  const lamp = (color: Color, at: Vector3, size: number, power: number) => {
    const mesh = new Mesh(
      new SphereGeometry(size, 24, 16),
      new MeshBasicMaterial({ color: color.multiplyScalar(power) }),
    )
    mesh.position.copy(at).multiplyScalar(10)
    scene.add(mesh)
  }
  lamp(new Color('white'), sun, 2.6, 9)
  lamp(cssColor('--sky-a'), new Vector3(-0.8, 0.2, 0.5), 4.4, 1.7)
  lamp(cssColor('--sky-b'), new Vector3(0.9, -0.1, 0.3), 4.4, 1.7)
  lamp(cssColor('--sky-c'), new Vector3(0, -0.9, -0.2), 5, 1.2)
  // A dark horizon gives the glass its edges.
  const horizon = new Mesh(
    new SphereGeometry(20, 32, 16, 0, Math.PI * 2, Math.PI * 0.47, Math.PI * 0.05),
    new MeshBasicMaterial({ color: cssColor('--shade').multiplyScalar(0.35), side: BackSide }),
  )
  scene.add(horizon)
  const maker = new PMREMGenerator(renderer)
  const texture = maker.fromScene(scene, 0.02).texture
  maker.dispose()
  scene.traverse((item) => {
    if (item instanceof Mesh) {
      item.geometry.dispose()
      ;(item.material as MeshBasicMaterial).dispose()
    }
  })
  return texture
}

/** Words in a scene, with or without a capsule behind them. */
export function label(text: string, height: number, color: string, pill?: string) {
  const board = document.createElement('canvas')
  const pen = board.getContext('2d')!
  const font = '650 128px "Mona Sans Variable", sans-serif'
  pen.font = font
  board.width = Math.ceil(pen.measureText(text).width) + (pill ? 144 : 24)
  board.height = 200
  pen.font = font
  pen.textBaseline = 'middle'
  pen.textAlign = 'center'
  if (pill) {
    pen.fillStyle = pill
    pen.beginPath()
    pen.roundRect(4, 4, board.width - 8, 192, 96)
    pen.fill()
  }
  pen.fillStyle = color
  pen.fillText(text, board.width / 2, 108)
  const map = new CanvasTexture(board)
  map.colorSpace = SRGBColorSpace
  const sprite = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }))
  sprite.scale.set((height * board.width) / 200, height, 1)
  return sprite
}
