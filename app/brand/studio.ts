// The studio of the brand page: banners and icons drawn in the browser, with the scenes, the light and the materials of the site.
// The sky and the words are drawn flat, the scene in 3D between them. The same code draws a thumbnail and the final file.
import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DataTexture,
  DirectionalLight,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  MeshToonMaterial,
  NearestFilter,
  NoToneMapping,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  RedFormat,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type ColorRepresentation,
  type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const scenes = ['duo', 'orbit', 'loop', 'door', 'city', 'shy'] as const
export const moods = ['calm', 'wink', 'laugh', 'talk', 'think', 'sleep'] as const
export interface Banner {
  scene: (typeof scenes)[number]
  mood: (typeof moods)[number]
  look: Look
  title: string
  line: string
  call: string
}
export interface Icon {
  subject: 'symbiose' | 'portrait' | 'rings'
  ground: 'duo' | 'sky' | 'none'
  shape: 'square' | 'round' | 'circle'
  mood: (typeof moods)[number]
  look: Look
}
/** Half the width of a scene, for the banners where the profile picture leaves less room. */
const HALF: Partial<Record<Banner['scene'], number>> = { duo: 1.1, loop: 1.24, orbit: 1.18, door: 0.85, city: 0.8 }
/** `pad` leaves room around the subject, `solid` is a full square without transparency, `layer` is the subject alone. */
export interface Size {
  w: number
  h: number
  pad?: number
  solid?: boolean
  layer?: boolean
  /** The ground alone. */ bare?: boolean
  /** This shape, whatever the choice. */ as?: Icon['shape']
  safe?: [number, number]
  photo?: [number, number, number]
}
const ORANGE = '#ff6900';
  const BLUE = '#2b7fff';
  const INK = '#020618'

/** The colours of a look, without touching the page. */
function tones(look: Look) {
  const root = document.createElement('div')
  applyLook(look, root)
  const read = (name: string) => root.style.getPropertyValue(name);
    const night = isNight(look.hour)
  return {
    night,
    ground: read('--ground'),
    sky: [read('--sky-a'), read('--sky-b'), read('--sky-c')],
    sx: Number(read('--sx')),
    sy: Number(read('--sy')),
    text: night ? '#ffffff' : INK,
    soft: night ? '#ffffffd0' : '#020618c4',
    key: `oklch(${night ? 0.55 : 0.46} 0.17 ${(262 + look.hue) % 360})`,
  }
}
const clear = (color: string) => color.replace(')', ' / 0)')
/** three.js does not read oklch: the browser does it, on one pixel. */
function rgb(color: string) {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!
  pen.fillStyle = color
  pen.fillRect(0, 0, 1, 1)
  const [r, g, b] = pen.getImageData(0, 0, 1, 1).data
  return new Color().setRGB(r! / 255, g! / 255, b! / 255, SRGBColorSpace)
}

function sky(pen: CanvasRenderingContext2D, w: number, h: number, look: Look) {
  const c = tones(look);
    const long = Math.max(w, h)
  pen.fillStyle = c.ground
  pen.fillRect(0, 0, w, h)
  const glow = (x: number, y: number, r: number, color: string) => {
    const light = pen.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, color)
    light.addColorStop(1, clear(color))
    pen.fillStyle = light
    pen.fillRect(0, 0, w, h)
  }
  if (look.material === 'glass') {
    glow(w * 0.12, h * 0.05, long * 0.55, c.sky[0]!)
    glow(w * 0.95, h * 0.9, long * 0.5, c.sky[1]!)
    glow(w * 0.5, h * 1.25, long * 0.45, c.sky[2]!)
  } else if (look.material === 'soft') {
    pen.globalAlpha = 0.55
    glow(w * (0.5 + c.sx * 0.5), -h * 0.2, long * 0.7, c.sky[1]!)
    pen.globalAlpha = 1
  } else {
    // Paper: dots of ink that get smaller, like a print.
    const step = Math.max(6, Math.min(w, h) / 26)
    pen.fillStyle = c.sky[0]!
    for (let y = 0; y * step < h + step; y++)
      for (let x = 0; x * step < w + step; x++) {
        const px = (x + (y % 2) / 2) * step;
          const py = y * step;
          const r = step * 0.42 * Math.max(0, 1 - Math.hypot(px / long, (h - py) / long) * 1.25)
        if (r > 0.4) {
          pen.beginPath()
          pen.arc(px, py, r, 0, 7)
          pen.fill()
        }
      }
  }
  return c
}

/** The same places at each drawing. */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const picture = async (src: string) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** A sentence cut in `count` lines that are as even as possible. */
export function cut(text: string, count: number, wide: (text: string) => number) {
  const all = text.split(/\s+/).filter(Boolean)
  const fill = (max: number) =>
    all.reduce<string[]>((lines, word) => {
      const next = lines.length ? `${lines.at(-1)} ${word}` : word
      if (lines.length && wide(next) <= max) lines[lines.length - 1] = next
      else lines.push(word)
      return lines
    }, [])
  let low = 0;
    let high = wide(all.join(' '))
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2
    if (fill(middle).length <= count) high = middle
    else low = middle
  }
  return fill(high)
}
export async function createStudio() {
  const canvas = document.createElement('canvas')
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
  } catch {
    return
  }
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.toneMapping = NoToneMapping
  const maker = new PMREMGenerator(renderer);
    const room = maker.fromScene(new RoomEnvironment(), 0.03).texture
  const steps = new DataTexture(new Uint8Array([120, 190, 255]), 3, 1, RedFormat)
  steps.minFilter = steps.magFilter = NearestFilter
  steps.needsUpdate = true
  const [bust, ...heads] = await Promise.all(
    [
      picture('/images/moncef-bust.webp'),
      ...moods.map((mood) => picture(`/images/brand/assistant/${mood}.png`)),
      document.fonts.load('720 40px "Mona Sans Variable"'),
      document.fonts.load('560 40px "Mona Sans Variable"'),
    ].slice(0, 7) as Promise<HTMLImageElement>[],
  )
  const paper = (image: HTMLImageElement | HTMLCanvasElement) => {
    const texture = new Texture(image)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    texture.needsUpdate = true
    return texture
  }
  // The bust stops at the bottom of the photo: round corners there, as on the home page.
  const soften = (image: HTMLImageElement) => {
    const board = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
      const pen = board.getContext('2d')!
    pen.beginPath()
    pen.roundRect(0, 0, image.width, image.height, [0, 0, image.width * 0.12, image.width * 0.12])
    pen.clip()
    pen.drawImage(image, 0, 0)
    return board
  }
  const faces = heads.map(paper);
    const person = paper(soften(bust!))
  await Promise.all([
    document.fonts.load('720 40px "Mona Sans Variable"'),
    document.fonts.load('560 40px "Mona Sans Variable"'),
  ])

  /** The scene in 3D. One unit is about the height of the art, its middle is at 0. */
  function build(piece: Banner) {
    const { look } = piece;
      const c = tones(look);
      const scene = new Scene();
      const art = new Group();
      const trash: (BufferGeometry | Material)[] = []
    const flat = look.material === 'matte';
      const clay = look.material === 'soft';
      const ground = rgb(c.ground)
    const skin = (color: ColorRepresentation, extra: object = {}): Material => {
      const own = new Color(color);
        const made = flat
          ? new MeshToonMaterial({ color: own, gradientMap: steps, ...extra })
          : clay
            ? new MeshStandardMaterial({
                color: own.lerp(ground, 0.12),
                roughness: 0.82,
                envMapIntensity: 0.5,
                ...extra,
              })
            : new MeshPhysicalMaterial({
                color: own,
                roughness: 0.16,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
                envMapIntensity: 0.85,
                ...extra,
              })
      trash.push(made)
      return made
    }
    const put = (shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
      trash.push(shape)
      const one = new Mesh(shape, material)
      one.position.set(x, y, z)
      one.castShadow = one.receiveShadow = true
      art.add(one)
      return one
    }
    const card = (map: Texture, high: number, x: number, y: number, z: number) => {
      const image = map.image as HTMLImageElement;
        const material = new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, toneMapped: false })
      const one = put(new PlaneGeometry((high * image.width) / image.height, high), material, x, y, z)
      trash.push(material)
      one.castShadow = one.receiveShadow = false
      one.renderOrder = 5
      return one
    }
    const symbiose = (high: number, x: number, y: number, z: number) =>
      card(faces[moods.indexOf(piece.mood)]!, high, x, y, z)
    const ball = (r: number, color: ColorRepresentation, x: number, y: number, z: number) =>
      put(new SphereGeometry(r, 48, 32), skin(color), x, y, z)
    scene.environment = flat ? null : room
    scene.environmentIntensity = c.night ? 0.42 : 0.8
    scene.add(
      new AmbientLight('#ffffff', flat ? 1.5 : c.night ? 0.35 : 0.7),
      new HemisphereLight(rgb(c.sky[0]!), ground, c.night ? 0.8 : 1.1),
    )
    const sun = new DirectionalLight(c.night ? '#c9dcff' : '#fff6e8', c.night ? 1.4 : 2.5)
    sun.position.set(c.sx * 4 || 0.5, 5, 5)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.radius = flat ? 0 : 6
    sun.shadow.normalBias = 0.02
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 20 })
    scene.add(sun)

    if (piece.scene === 'loop') {
      // Eight threads that go from the person to the agent and back.
      for (let i = 0; i < 8; i++) {
        const k = 0.62 + i * 0.055;
          const path = new CatmullRomCurve3(
            Array.from({ length: 160 }, (_, p) => {
              const a = (p / 160) * 2 * Math.PI;
                const d = 1 + Math.sin(a) ** 2
              return new Vector3(
                (Math.cos(a) / d) * 1.12 * k,
                ((Math.sin(a) * Math.cos(a)) / d) * 1.5 * k,
                Math.sin(a) * 0.22 + (i - 4) * 0.012,
              )
            }),
            true,
          )
        const shape = new TubeGeometry(path, 320, 0.0215, 14, true);
          const at = shape.getAttribute('position');
          const ink: number[] = [];
          const [from, to, mid] = [new Color('#ff7a1a'), new Color('#3f87ff'), new Color(flat ? '#7c5cff' : '#d77bff')];
          const one = new Color()
        for (let v = 0; v < at.count; v++) {
          const s = Math.min(1, Math.max(0, at.getX(v) / 1.5 + 0.5))
          one.copy(from).lerp(mid, Math.min(1, s * 2))
          if (s > 0.5) one.copy(mid).lerp(to, s * 2 - 1)
          ink.push(one.r, one.g, one.b)
        }
        shape.setAttribute('color', new Float32BufferAttribute(ink, 3))
        put(shape, skin('#ffffff', { vertexColors: true }))
      }
      symbiose(0.62, -0.62, 0.03, 0.3)
      ball(0.085, BLUE, 0.62, 0, 0.1)
      ball(0.05, ORANGE, 0.93, 0.42, 0.2)
      ball(0.035, BLUE, -0.98, -0.42, 0.2)
      ball(0.03, ORANGE, 0.12, 0.44, 0)
      art.rotation.set(-0.12, 0.2, -0.05)
      art.scale.setScalar(1.12)
    } else if (piece.scene === 'door') {
      const wood = skin('#d9480f');
        const frame = skin(ORANGE);
        const panel = skin('#f97a35')
      const glow = new MeshBasicMaterial({ color: '#ffe2b0', toneMapped: false })
      trash.push(glow)
      put(new BoxGeometry(0.72, 1.3, 0.01), glow, -0.12, 0.03, -0.06).castShadow = false
      for (const [w, h, x, y] of [
        [0.1, 1.42, -0.52, 0.04],
        [0.1, 1.42, 0.28, 0.04],
        [0.9, 0.1, -0.12, 0.71],
      ] as const)
        put(new RoundedBoxGeometry(w, h, 0.16, 4, 0.035), frame, x, y, 0)
      const leaf = new Group()
      leaf.position.set(-0.47, 0.02, 0.05)
      leaf.rotation.y = -2.2
      art.add(leaf)
      const plank = put(new RoundedBoxGeometry(0.7, 1.3, 0.06, 4, 0.02), wood, 0.35, 0, 0)
      leaf.add(plank)
      for (const y of [0.3, -0.32])
        leaf.add(put(new RoundedBoxGeometry(0.46, 0.46, 0.05, 4, 0.02), panel, 0.35, y, 0.02))
      leaf.add(put(new SphereGeometry(0.045, 24, 16), skin(BLUE), 0.62, -0.02, 0.07))
      // The light that falls on the floor.
      const beam = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
        const pen = beam.getContext('2d')!;
        const fade = pen.createLinearGradient(0, 0, 0, 256)
      fade.addColorStop(0, '#ffdca0ff')
      fade.addColorStop(1, '#ffb05c00')
      pen.fillStyle = fade
      pen.beginPath()
      pen.moveTo(88, 0)
      pen.lineTo(168, 0)
      pen.lineTo(256, 256)
      pen.lineTo(0, 256)
      pen.fill()
      const lit = new MeshBasicMaterial({
        map: new CanvasTexture(beam),
        transparent: true,
        toneMapped: false,
        depthWrite: false,
        opacity: c.night ? 0.9 : 0.75,
      })
      trash.push(lit)
      lit.map!.colorSpace = SRGBColorSpace
      const spill = put(new PlaneGeometry(2.1, 1.5), lit, -0.12, -0.655, 0.72)
      spill.rotation.x = -Math.PI / 2
      spill.castShadow = spill.receiveShadow = false
      const shade = new ShadowMaterial({ opacity: c.night ? 0.4 : 0.2 })
      trash.push(shade)
      const floor = put(new PlaneGeometry(12, 8), shade, 0, -0.665, 1)
      floor.rotation.x = -Math.PI / 2
      floor.castShadow = false
      const lamp = new PointLight('#ffb45c', 5, 5)
      lamp.position.set(-0.1, 0.2, 0.45)
      art.add(lamp)
      symbiose(0.78, 0.34, -0.22, 0.75)
      ball(0.05, ORANGE, 0.95, -0.6, 0.6)
      ball(0.075, BLUE, 1.12, -0.58, 0.3)
      art.rotation.set(0.14, -0.12, 0)
      art.scale.setScalar(0.7)
      art.position.set(0.12, 0.02, 0)
    } else if (piece.scene === 'city') {
      const random = dice(11);
        const box = new RoundedBoxGeometry(1, 1, 1, 3, 0.09);
        const roof = new RoundedBoxGeometry(1, 1, 1, 3, 0.18)
      trash.push(box, roof)
      const walls = new InstancedMesh(box, skin('#ffffff'), 1400);
        const tops = new InstancedMesh(roof, skin('#ffffff'), 1400);
        const at = new Matrix4();
        const body = c.night
          ? ['#1d2b57', '#263a76', '#16224a', BLUE, '#101a3c']
          : ['#e9eff9', '#d5e0f3', '#b9cbec', BLUE, '#0b1a45']
      let n = 0
      for (let gx = -24; gx < 24; gx++)
        for (let gz = -14; gz < 14; gz++) {
          if (gx % 5 === 0 || gz % 5 === 0) continue
          const near = Math.hypot(gx + 1, gz);
            const high = near < 2.2 ? 0.08 : 0.08 + random() ** 2.4 * 0.62;
            const pick = random();
            const x = gx * 0.17;
            const z = gz * 0.17;
            const wide = 0.115 + random() * 0.03
          at.makeScale(wide, high, wide).setPosition(x, high / 2, z)
          walls.setMatrixAt(n, at)
          walls.setColorAt(n, new Color(body[pick < 0.4 ? 0 : pick < 0.6 ? 1 : pick < 0.8 ? 2 : pick < 0.93 ? 3 : 4]))
          at.makeScale(wide * 0.62, 0.05, wide * 0.62).setPosition(x, high + 0.025, z)
          tops.setMatrixAt(n, at)
          tops.setColorAt(n, new Color(random() < 0.36 ? ORANGE : body[random() < 0.5 ? 1 : 2]))
          n++
        }
      walls.count = tops.count = n
      for (const one of [walls, tops]) {
        one.castShadow = one.receiveShadow = true
        one.frustumCulled = false
        art.add(one)
      }
      // The streets carry what goes between the systems.
      for (const [i, z] of [-1.7, -0.85, 0, 0.85, 1.7].entries()) {
        const road = put(
          new TubeGeometry(new CatmullRomCurve3([new Vector3(-4.2, 0.02, z), new Vector3(4.2, 0.02, z)]), 2, 0.014, 8),
          skin(i % 2 ? ORANGE : BLUE),
        )
        road.castShadow = false
        for (let k = 0; k < 5; k++) ball(0.034, i % 2 ? ORANGE : BLUE, -2 + k * 0.9 + random() * 0.4, 0.05, z)
      }
      for (const [i, x] of [-3.4, -2.55, -1.7, -0.85, 0, 0.85, 1.7, 2.55, 3.4].entries())
        put(
          new TubeGeometry(new CatmullRomCurve3([new Vector3(x, 0.02, -2.5), new Vector3(x, 0.02, 2.5)]), 2, 0.014, 8),
          skin(i % 2 ? BLUE : ORANGE),
        ).castShadow = false
      const base = put(new BoxGeometry(12, 0.02, 12), skin(c.night ? '#0d1735' : '#cfdcf1'), 0, -0.012, 0)
      base.castShadow = false
      const shown = symbiose(0.72, -0.05, 0.5, 0.15)
      shown.rotation.set(-0.62, 0, 0, 'YXZ')
      art.rotation.set(0.66, 0, 0)
      art.position.y = -0.2
      art.scale.setScalar(1.1)
      // White walls need less light than the other scenes.
      if (!c.night && !flat) {
        scene.environmentIntensity = 0.35
        sun.intensity = 1.9
      }
    } else if (piece.scene === 'duo') {
      const tile = new RoundedBoxGeometry(1.06, 1.06, 0.12, 8, 0.055);
        const warm = put(tile, skin(ORANGE), -0.3, -0.13, -0.3);
        const cold = put(tile, skin(BLUE), 0.42, -0.06, -0.55)
      warm.rotation.z = 0.09
      cold.rotation.z = -0.16
      card(person, 1.28, -0.28, -0.03, 0.05)
      symbiose(0.72, 0.62, -0.16, 0.25)
      ball(0.07, ORANGE, 1.06, 0.42, -0.2)
      ball(0.045, BLUE, -0.98, 0.42, 0)
      ball(0.03, ORANGE, 0.42, 0.66, 0)
      art.rotation.y = 0.12
    } else if (piece.scene === 'orbit') {
      for (let i = 0; i < 4; i++) {
        const r = 0.6 + i * 0.13;
          const hoop = put(new TorusGeometry(r, 0.013 + (i % 2) * 0.006, 16, 200), skin(i % 2 ? BLUE : ORANGE))
        hoop.rotation.set(1.02 + i * 0.04, (i - 1.5) * 0.17, 0)
        for (let k = 0; k < 2; k++) {
          const bead = new Object3D()
          bead.rotation.copy(hoop.rotation)
          art.add(bead)
          const a = i * 1.9 + k * 2.7 + 0.5;
            const pearl = ball(0.045 + (i % 3) * 0.018, k ? BLUE : ORANGE, Math.cos(a) * r, Math.sin(a) * r, 0)
          bead.add(pearl)
        }
      }
      symbiose(0.92, 0, 0.1, 0.3)
    } else symbiose(1.35, 0, 0, 0)
    scene.add(art)
    return {
      scene,
      dispose() {
        art.traverse((one) => {
          if (one instanceof InstancedMesh) one.dispose()
        })
        for (const one of trash) one.dispose()
        sun.shadow.map?.dispose()
      },
    }
  }

  /** The largest title that fits, then the line and the button under it. */
  function words(
    pen: CanvasRenderingContext2D,
    piece: Banner,
    box: { x: number; y: number; w: number; h: number },
    middle: boolean,
    aside?: Word[],
  ) {
    const c = tones(piece.look);
      const typed = piece.title
        .split('\n')
        .map((one) => one.trim())
        .filter(Boolean)
    const font = (weight: number, size: number) => {
      pen.font = `${weight} ${size}px "Mona Sans Variable", system-ui, sans-serif`
      pen.letterSpacing = `${(weight > 700 ? -0.032 : -0.008) * size}px`
    }
    const parts = (size: number) => ({
      line: piece.line ? Math.max(size * 0.32, box.h * 0.055) : 0,
      call: piece.call ? Math.max(size * 0.3, box.h * 0.052) : 0,
    })
    const write = (text: string, x: number, y: number) => {
      if (!aside) {
        pen.fillText(text, x, y)
        return
      }
      // An SVG sets its letters on their feet, the canvas on their middle: the difference between the two is read on the letters.
      const { textBaseline } = pen;
        const centre = pen.measureText(text).actualBoundingBoxAscent
      pen.textBaseline = 'alphabetic'
      const feet = pen.measureText(text).actualBoundingBoxAscent
      pen.textBaseline = textBaseline
      const [, weight, size] = /^(\d+) ([\d.]+)px/.exec(pen.font)!
      aside.push({
        text,
        x,
        y: y + feet - centre,
        size: Number(size),
        weight: Number(weight),
        fill: String(pen.fillStyle),
        spacing: Number.parseFloat(pen.letterSpacing),
        middle: pen.textAlign === 'center',
      })
    }
    // A person who writes on one line lets the banner choose where to cut.
    font(740, 100)
    const choices =
      typed.length === 1
        ? [1, 2, 3, 4, 5].map((count) => cut(typed[0]!, count, (text) => pen.measureText(text).width))
        : [typed]
    let size = box.h * 0.5;
      let lines = typed
    const fits = (rows: string[]) => {
      const { line, call } = parts(size)
      font(740, size)
      const wide = Math.max(0, ...rows.map((one) => pen.measureText(one).width))
      font(520, line || 1)
      const wideLine = piece.line ? pen.measureText(piece.line).width : 0
      font(660, call || 1)
      const wideCall = piece.call ? pen.measureText(piece.call).width + call * 4.6 : 0
      return Math.max(wide, wideLine, wideCall) <= box.w && rows.length * size * 1.03 + line * 1.9 + call * 3.9 <= box.h
    }
    for (; size > 6; size *= 0.97) {
      const found = choices.find(fits)
      if (found) {
        lines = found
        break
      }
    }
    const { line, call } = parts(size);
      const high = lines.length * size * 1.03 + line * 1.9 + call * 3.6
    let y = box.y + (box.h - high) / 2
    const x = middle ? box.x + box.w / 2 : box.x
    pen.textAlign = middle ? 'center' : 'left'
    pen.textBaseline = 'middle'
    pen.fillStyle = c.text
    for (const one of lines) {
      font(740, size)
      write(one, x, y + size * 0.52)
      y += size * 1.03
    }
    if (piece.line) {
      font(520, line)
      pen.fillStyle = c.soft
      write(piece.line, x, y + line * 1.05)
      y += line * 1.9
    }
    if (!piece.call) return
    font(660, call)
    y += call * 0.75
    const w = pen.measureText(piece.call).width + call * 4.6;
      const h = call * 2.75;
      const left = middle ? x - w / 2 : x;
      const { material } = piece.look;
      const pill = (dx: number, dy: number) => {
        pen.beginPath()
        pen.roundRect(left + dx, y + dy, w, h, h / 2)
      }
    pen.save()
    if (material === 'matte') {
      pen.fillStyle = ORANGE
      pill(call * 0.22, call * 0.22)
      pen.fill()
      pen.fillStyle = c.text
      pill(0, 0)
      pen.fill()
    } else {
      pen.shadowColor = material === 'glass' ? c.key : '#00000059'
      pen.shadowBlur = call * 1.1
      pen.shadowOffsetY = call * 0.45
      pen.fillStyle = c.key
      pill(0, 0)
      pen.fill()
      pen.shadowColor = 'transparent'
      const shine = pen.createLinearGradient(0, y, 0, y + h)
      if (material === 'glass') {
        shine.addColorStop(0, '#ffffff4d')
        shine.addColorStop(0.48, '#ffffff14')
        shine.addColorStop(0.53, '#ffffff00')
        shine.addColorStop(1, '#ffffff2e')
      } else {
        shine.addColorStop(0, '#ffffff2b')
        shine.addColorStop(1, '#00000030')
      }
      pen.fillStyle = shine
      pill(0, 0)
      pen.fill()
      if (material === 'glass') {
        pen.strokeStyle = '#ffffff70'
        pen.lineWidth = Math.max(1, call * 0.07)
        pill(0, 0)
        pen.stroke()
      }
    }
    pen.restore()
    pen.textAlign = 'left'
    pen.fillStyle = material === 'matte' && c.night ? INK : '#ffffff'
    write(piece.call, left + call * 1.25, y + h * 0.52)
    const cx = left + w - h / 2;
      const cy = y + h / 2;
      const r = h * 0.33
    pen.fillStyle = ORANGE
    pen.beginPath()
    pen.arc(cx, cy, r, 0, 7)
    pen.fill()
    pen.strokeStyle = INK
    pen.lineWidth = r * 0.2
    pen.lineCap = pen.lineJoin = 'round'
    pen.beginPath()
    pen.moveTo(cx - r * 0.42, cy)
    pen.lineTo(cx + r * 0.42, cy)
    pen.moveTo(cx + r * 0.08, cy - r * 0.36)
    pen.lineTo(cx + r * 0.42, cy)
    pen.lineTo(cx + r * 0.08, cy + r * 0.36)
    pen.stroke()
  }

  const camera = new PerspectiveCamera(24, 1, 0.1, 60)
  function banner(target: HTMLCanvasElement, piece: Banner, size: Size, scale = 1, aside?: Word[]) {
    const w = (target.width = Math.round(size.w * scale));
      const h = (target.height = Math.round(size.h * scale));
      const pen = target.getContext('2d')!;
      const c = sky(pen, w, h, piece.look);
      const wide = w / h > 1.25
    // The profile picture covers the left of the banner: everything that counts starts after it.
    const safe = size.safe ?? [0.93, wide ? 0.86 : 0.88];
      const free = size.photo && wide ? w * (size.photo[0] + size.photo[2] + 0.02) : 0;
      const sh = h * safe[1];
      const sx = free || (w * (1 - safe[0])) / 2;
      const sw = free ? w * 0.968 - free : w * safe[0];
      const sy = (h - sh) / 2;
      const shy = piece.scene === 'shy';
      const bare = !piece.title && !piece.line && !piece.call
    // Where the scene stands, and how many pixels one unit makes.
    const spot = shy
      ? {
          x: w - ((w - sw) / 2) * (size.safe ? 1 : 0.2) - sh * (wide ? 0.42 : 0.2),
          y: wide ? h * 0.52 : sy + sh * 0.76,
          s: wide ? sh * 0.86 : sw * 0.6,
        }
      : // Without words: a wallpaper. On a phone, the clock keeps the top.
        bare
        ? {
            x: w / 2,
            y: h * (wide ? 0.52 : 0.6),
            s: Math.min(h * (wide ? 0.62 : 0.5), (w * 0.44) / (HALF[piece.scene] ?? 0.8)),
          }
        : wide
          ? {
              x: sx + sw * (free ? 0.22 : 0.26),
              y: h * 0.5,
              s: Math.min(sh * (size.safe ? 1.05 : 0.88), sw * (free ? 0.215 / (HALF[piece.scene] ?? 1) : 0.21)),
            }
          : { x: w / 2, y: sy + sh * 0.73, s: Math.min(sh * 0.4, sw * 0.47) }
    const { scene, dispose } = build(piece)
    renderer.setPixelRatio(Math.max(w, h) <= 2048 ? 2 : 1)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * spot.s)
    camera.setViewOffset(w, h, w / 2 - spot.x, h / 2 - spot.y, w, h)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    pen.drawImage(canvas, 0, 0, w, h)
    dispose()
    if (bare) return
    if (piece.scene === 'city') {
      // The city goes away in the light, under the words.
      const mist = wide
        ? pen.createLinearGradient(sx + sw * 0.34, 0, sx + sw * 0.56, 0)
        : pen.createLinearGradient(0, sy + sh * 0.52, 0, sy + sh * 0.36)
      mist.addColorStop(0, clear(c.ground))
      mist.addColorStop(1, c.ground)
      pen.fillStyle = mist
      pen.fillRect(0, 0, w, h)
    }
    words(
      pen,
      piece,
      shy && wide
        ? { x: sx + sw * (free ? 0.04 : 0.18), y: sy, w: sw * (free ? 0.66 : 0.52), h: sh }
        : wide
          ? { x: sx + sw * (free ? 0.46 : 0.5), y: sy, w: sw * (free ? 0.54 : 0.5), h: sh }
          : { x: sx, y: sy, w: sw, h: sh * 0.44 },
      !wide,
      aside,
    )
  }

  function icon(target: HTMLCanvasElement, piece: Icon, size: Size) {
    const n = (target.width = target.height = size.w);
      const pen = target.getContext('2d')!;
      const { material } = piece.look;
      const shape = size.as ?? piece.shape
    pen.save()
    if (shape !== 'square' && !size.solid) {
      pen.beginPath()
      pen.roundRect(0, 0, n, n, shape === 'circle' ? n / 2 : n * 0.225)
      pen.clip()
    }
    const ground = size.layer ? 'none' : piece.ground === 'none' && size.solid ? 'duo' : piece.ground;
      const pad = size.layer && piece.subject === 'portrait' ? 0.7 : (size.pad ?? 1) // The cut of the photo stays outside of what a phone shows.
    if (ground === 'sky') sky(pen, n, n, piece.look)
    if (ground === 'duo') {
      const slope = (a: string, b: string) => {
        const one = pen.createLinearGradient(0, 0, n * 0.25, n)
        one.addColorStop(0, a)
        one.addColorStop(1, b)
        return one
      }
      pen.fillStyle = material === 'matte' ? ORANGE : slope('#ffb067', '#ff6a13')
      pen.fillRect(0, 0, n, n)
      const plate = (x: number, y: number, s: number, turn: number, fill: string | CanvasGradient, line: string) => {
        pen.save()
        pen.translate(x * n, y * n)
        pen.rotate(turn)
        pen.beginPath()
        pen.roundRect((-s * n) / 2, (-s * n) / 2, s * n, s * n, s * n * 0.22)
        if (material === 'soft') {
          pen.shadowColor = '#00000055'
          pen.shadowBlur = n * 0.06
        }
        pen.fillStyle = fill
        pen.fill()
        pen.shadowColor = 'transparent'
        pen.strokeStyle = line
        pen.lineWidth = n * 0.006
        if (material === 'glass') pen.stroke()
        pen.restore()
      }
      if (material === 'glass') plate(0.2, 0.62, 0.95, -0.25, '#ffffff30', '#ffffff80')
      plate(1, 0.66, 1.02, 0.22, material === 'matte' ? BLUE : slope('#60a5fa', '#1d4ed8'), '#ffffff90')
    }
    if (size.bare) {
      pen.restore()
      return
    }
    if (pad < 1) {
      pen.translate((n * (1 - pad)) / 2, (n * (1 - pad)) / (piece.subject === 'portrait' && !size.layer ? 1 : 2))
      pen.scale(pad, pad)
    }
    const draw = (image: HTMLImageElement, high: number, x: number, y: number) =>
      pen.drawImage(
        image,
        n * x - (high * n * image.width) / image.height / 2,
        n * y,
        (high * n * image.width) / image.height,
        high * n,
      )
    // The whole head stays inside the circle that the networks cut.
    if (piece.subject === 'portrait') draw(bust!, 0.9, 0.5, 0.1)
    else if (piece.subject === 'symbiose') {
      const inside = ground === 'none' ? 1 : 0.84
      draw(heads[moods.indexOf(piece.mood)]!, inside, 0.5, (1 - inside) / 2 + 0.01)
    } else {
      const k = (n * 0.72) / 44;
        const left = n * 0.14;
        const top = (n - 28 * k) / 2;
        const duo = ground === 'duo';
        const ring = (x: number, color: string, from = 0, to = 7) => {
          pen.beginPath()
          pen.arc(left + x * k, top + 14 * k, 10.5 * k, from, to)
          pen.strokeStyle = color
          pen.lineWidth = 5.5 * k
          pen.stroke()
        }
      const [warm, cold] = duo ? ['#ffffff', '#dbeafe'] : [ORANGE, BLUE]
      ring(29.5, warm!)
      ring(14.5, cold!)
      ring(29.5, warm!, Math.PI * 1.03, Math.PI * 1.25)
    }
    pen.restore()
  }
  return {
    banner,
    icon,
    dispose() {
      for (const one of [...faces, person, steps, room]) one.dispose()
      maker.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
/** A word that was left out of the picture, to be written above it as a vector. */
export interface Word {
  text: string
  x: number
  y: number
  size: number
  weight: number
  fill: string
  spacing: number
  middle: boolean
}
export type Studio = NonNullable<Awaited<ReturnType<typeof createStudio>>>
