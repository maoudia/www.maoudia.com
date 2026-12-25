// The person and their digital twin, from one photo. A depth map, computed once from the photo, gives the relief: no pixel of the face is redrawn.
// The twin is the same relief, drawn with the blue points of an agent.
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshBasicMaterial, PlaneGeometry, Points, ShaderMaterial, SRGBColorSpace, TextureLoader } from 'three'

const WIDTH = 986, HEIGHT = 1120
/** What the frame shows, in pixels of the photo: head and shoulders, like the profile pictures. */
const FRAME = { x: 440, y: 375, height: 820 }

/** One unit is the height of the frame, and its centre is at 0. */
export async function loadPortrait() {
  const image = new Image(); image.src = '/images/moncef-depth.webp'
  const [photo] = await Promise.all([new TextureLoader().loadAsync('/images/moncef.webp'), image.decode()])
  const read = (source: CanvasImageSource, width: number, height: number) => {
    const pen = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!
    pen.drawImage(source, 0, 0, width, height); return pen.getImageData(0, 0, width, height).data
  }
  const { width, height } = image, depth = read(image, width, height), color = read(photo.image as CanvasImageSource, width, height)
  photo.colorSpace = SRGBColorSpace; photo.anisotropy = 8
  const pixel = (u: number, v: number) => (Math.round(v * (height - 1)) * width + Math.round(u * (width - 1))) * 4
  const lift = (u: number, v: number) => (depth[pixel(u, v)]! / 255 - 0.55) * 0.34
  const X = (u: number) => (u * WIDTH - FRAME.x) / FRAME.height, Y = (v: number) => (FRAME.y - v * HEIGHT) / FRAME.height

  const shape = new PlaneGeometry(1, 1, 180, 204), points = shape.getAttribute('position'), uv = shape.getAttribute('uv')
  for (let i = 0; i < points.count; i++) { const u = uv.getX(i), v = 1 - uv.getY(i); points.setXYZ(i, X(u), Y(v), lift(u, v)) }
  const merge = { value: 0 }
  const paint = new MeshBasicMaterial({ map: photo, transparent: true, alphaTest: 0.35, toneMapped: false })
  // When the two merge, each has one half. The photo itself is never redrawn: it stops at the line.
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.merge = merge
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position.xy;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;\nuniform float merge;')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif (vAt.x > mix(1.2, 0.0, merge)) discard;')
  }
  const person = new Mesh(shape, paint)

  const at: number[] = [], light: number[] = [], dice: number[] = []
  for (let row = 0; row < 150; row++) for (let column = 0; column < 132; column++) {
    const u = (column + (row % 2) / 2) / 132, v = row / 150, p = pixel(Math.min(1, u), v)
    if (color[p + 3]! < 150) continue
    at.push(X(u), Y(v), lift(u, v)); dice.push(Math.random())
    light.push(Math.min(1, (color[p]! * 0.4 + color[p + 1]! * 0.4 + color[p + 2]! * 0.2) / 200))
  }
  const cloud = new BufferGeometry()
  cloud.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); cloud.setAttribute('light', new BufferAttribute(new Float32Array(light), 1)); cloud.setAttribute('dice', new BufferAttribute(new Float32Array(dice), 1))
  const look = { time: { value: 0 }, merge, shown: { value: 0 }, size: { value: 1 }, deep: { value: new Color('#1e40af') }, bright: { value: new Color('#ffffff') } }
  const dots = new ShaderMaterial({
    uniforms: look, transparent: true, depthWrite: false,
    vertexShader: `
      attribute float light; attribute float dice;
      uniform float time, merge, shown, size;
      varying float vLight; varying float vShown;
      void main() {
        vec3 p = position;
        // Points arrive from all around. Once merged, they keep their half.
        p.xy += normalize(p.xy + vec2(0.0001, 0.12)) * (1.0 - shown) * (0.15 + dice * 0.5);
        p.z += sin(time * 1.3 + p.y * 14.0 + dice * 3.0) * 0.006;
        float wave = smoothstep(0.08, 0.0, abs(p.y - 0.75 + mod(time * 0.28, 1.6)));
        vLight = light + wave * 0.7; vShown = shown * (1.0 - merge * step(position.x, 0.004));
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
  const twin = new Points(cloud, dots); twin.renderOrder = 1
  return { person, twin, look, dispose() { shape.dispose(); paint.dispose(); photo.dispose(); cloud.dispose(); dots.dispose() } }
}
