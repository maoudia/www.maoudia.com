// The digital twin of the person, from the photo and a depth map computed once from it: a relief drawn with the blue points of an agent.
// The person is the photo itself, in HTML. Drawn in relief, the face looked distorted.
import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial } from 'three'

const WIDTH = 986
const HEIGHT = 1120
/** What the frame shows, in pixels of the photo: head and shoulders, like the profile pictures. The middle of the nose is in the middle. */
const FRAME = { x: 425, y: 375, height: 820 }

/** One unit is the height of the frame, and its centre is at 0. */
export async function loadTwin() {
  const image = new Image()
  const photo = new Image()
  image.src = '/images/moncef-depth.webp'
  photo.src = '/images/moncef.webp'
  await Promise.all([photo.decode(), image.decode()])
  const read = (source: CanvasImageSource, width: number, height: number) => {
    const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!
    pen.drawImage(source, 0, 0, width, height)
    return pen.getImageData(0, 0, width, height).data
  }
  const { width, height } = image
  const depth = read(image, width, height)
  const color = read(photo, width, height)
  const pixel = (u: number, v: number) => (Math.round(v * (height - 1)) * width + Math.round(u * (width - 1))) * 4
  const lift = (u: number, v: number) => (depth[pixel(u, v)]! / 255 - 0.55) * 0.34
  const X = (u: number) => (u * WIDTH - FRAME.x) / FRAME.height
  const Y = (v: number) => (FRAME.y - v * HEIGHT) / FRAME.height

  const merge = { value: 0 }
  const seam = { value: 0 }
  const free = { value: 1 }
  const at: number[] = []
  const light: number[] = []
  const dice: number[] = []
  for (let row = 0; row < 150; row++)
    for (let column = 0; column < 132; column++) {
      const u = (column + (row % 2) / 2) / 132
      const v = row / 150
      const p = pixel(Math.min(1, u), v)
      if (color[p + 3]! < 150) continue
      at.push(X(u), Y(v), lift(u, v))
      dice.push(Math.random())
      light.push(Math.min(1, (color[p]! * 0.4 + color[p + 1]! * 0.4 + color[p + 2]! * 0.2) / 200))
    }
  const cloud = new BufferGeometry()
  cloud.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  cloud.setAttribute('light', new BufferAttribute(new Float32Array(light), 1))
  cloud.setAttribute('dice', new BufferAttribute(new Float32Array(dice), 1))
  const look = {
    time: { value: 0 },
    merge,
    seam,
    free,
    shown: { value: 0 },
    size: { value: 1 },
    deep: { value: new Color('#1e40af') },
    bright: { value: new Color('#ffffff') },
  }
  const dots = new ShaderMaterial({
    uniforms: look,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float light; attribute float dice;
      uniform float time, merge, seam, free, shown, size;
      varying float vLight; varying float vShown;
      void main() {
        vec3 p = position;
        // Points arrive from all around. Once merged, they keep their half.
        p.xy += normalize(p.xy + vec2(0.0001, 0.12)) * (1.0 - shown) * (0.15 + dice * 0.5);
        p.z = p.z * free + sin(time * 1.3 + p.y * 14.0 + dice * 3.0) * 0.006;
        float wave = smoothstep(0.08, 0.0, abs(p.y - 0.75 + mod(time * 0.28, 1.6)));
        vLight = light + wave * 0.7; vShown = shown * (1.0 - merge * step(position.x, seam + 0.004));
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = size * (0.55 + light * 0.75 + wave * 0.5) / -view.z;
      }`,
    fragmentShader: `
      uniform vec3 deep, bright; varying float vLight; varying float vShown;
      void main() {
        float far = length(gl_PointCoord - 0.5);
        if (far > 0.5) discard;
        gl_FragColor = vec4(mix(deep, bright, clamp(vLight, 0.22, 1.0)), smoothstep(0.5, 0.34, far) * vShown);
        #include <colorspace_fragment>
      }`,
  })
  const twin = new Points(cloud, dots)
  twin.renderOrder = 1
  return {
    twin,
    look,
    dispose() {
      cloud.dispose()
      dots.dispose()
    },
  }
}
