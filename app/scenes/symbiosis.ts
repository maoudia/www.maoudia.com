// The Fusion show: the page falls apart into points, and they build a face, a network, then both at once.
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
} from 'three'

const COUNT = 9000
/** `spots` are the blocks of the page, in pixels: the points start on their edges. */
export async function createSymbiosis(canvas: HTMLCanvasElement, spots: DOMRect[]) {
  const [renderer, portrait] = [createRenderer(canvas), await loadTwin()]
  if (!renderer) {
    portrait.dispose()
    return
  }
  const face = portrait.twin.geometry.getAttribute('position')
  const bright = portrait.twin.geometry.getAttribute('light')
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 50)
  camera.position.z = 4.4
  const high = 2 * Math.tan(Math.PI / 12) * camera.position.z
  const unit = high / innerHeight
  const page: number[] = []
  const head: number[] = []
  const net: number[] = []
  const both: number[] = []
  const light: number[] = []
  const dice: number[] = []
  const SIZE = 1.36
  const LOW = -0.02
  for (let i = 0; i < COUNT; i++) {
    const spot = spots[i % Math.max(1, spots.length)] ?? new DOMRect(0, 0, innerWidth, innerHeight)
    const along = Math.random() * 2 * (spot.width + spot.height)
    const [px, py] =
      along < spot.width
        ? [along, 0]
        : along < spot.width + spot.height
          ? [spot.width, along - spot.width]
          : along < 2 * spot.width + spot.height
            ? [along - spot.width - spot.height, spot.height]
            : [0, along - 2 * spot.width - spot.height]
    page.push((spot.x + px - innerWidth / 2) * unit, (innerHeight / 2 - spot.y - py) * unit, 0)
    const at = Math.floor((i / COUNT) * face.count)
    const fx = face.getX(at) * SIZE
    const fy = face.getY(at) * SIZE + LOW
    const fz = face.getZ(at) * SIZE
    const luck = Math.random()
    head.push(fx, fy, fz)
    light.push(bright.getX(at))
    dice.push(luck)
    const y = 1 - ((i + 0.5) / COUNT) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * 2.39996
    const wave = 0.66 + 0.05 * Math.sin(a * 5) * Math.cos(y * 9)
    net.push(Math.cos(a) * r * wave, y * wave, Math.sin(a) * r * wave)
    // The end: most points are the face again, then the photo takes their place. The others hold it in one ring.
    if (luck < 0.75) both.push(fx * 0.82, fy * 0.82, fz * 0.82)
    else {
      const turn = Math.random() * Math.PI * 2
      const thick = (Math.random() - 0.5) * 0.09
      both.push(Math.cos(turn) * (0.86 + thick), Math.sin(turn) * (0.86 + thick), (Math.random() - 0.5) * 0.09)
    }
  }
  portrait.dispose()
  const cloud = new BufferGeometry()
  for (const [name, list, size] of [
    ['position', page, 3],
    ['head', head, 3],
    ['net', net, 3],
    ['both', both, 3],
    ['light', light, 1],
    ['dice', dice, 1],
  ] as const)
    cloud.setAttribute(name, new Float32BufferAttribute(list, size))
  const look = {
    time: { value: 0 },
    one: { value: 0 },
    two: { value: 0 },
    three: { value: 0 },
    size: { value: 1 },
    dim: { value: 1 },
    photo: { value: 0 },
    person: { value: new Color('#ff8a3d') },
    agent: { value: new Color('#4d9bff') },
  }
  const paint = new ShaderMaterial({
    uniforms: look,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `
      attribute vec3 head, net, both; attribute float light, dice; uniform float time, one, two, three, size, dim, photo; uniform vec3 person, agent; varying vec3 vColor; varying float vAlpha;
      float ease(float v, float late) { float t = clamp(v * 1.5 - late * 0.5, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
      vec3 spin(vec3 p, float a) { return vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); }
      void main() {
        float a = ease(one, dice), b = ease(two, dice), c = ease(three, dice);
        vec3 p = mix(position, spin(head, sin(time * 0.6) * 0.22), a);
        p = mix(p, spin(net * (1.0 + 0.04 * sin(time * 2.0 + net.y * 8.0)), time * 0.7), b);
        p = mix(p, spin(both, sin(time * 0.7) * 0.2), c);
        // Between two shapes, the points swirl.
        float loose = sin(a * 3.1416) + sin(b * 3.1416) + sin(c * 3.1416);
        p += vec3(sin(dice * 40.0 + time * 2.0), cos(dice * 70.0 + time * 1.7), sin(dice * 90.0)) * loose * 0.22;
        float sweep = smoothstep(0.07, 0.0, abs(p.y - 0.9 + mod(time * 0.7, 2.2)));
        // First one half each, then together everywhere.
        float half_ = step(head.x, 0.0), mixed = step(0.5, fract(dice * 7.0));
        vColor = mix(agent, person, mix(half_, mixed, max(b, c))) * (0.55 + sweep); vColor = mix(vColor, vec3(1.0), light * 0.4 * a);
        vAlpha = mix(0.5, clamp(light * 0.95 + 0.12, 0.0, 1.0), a * (1.0 - b)) ; vAlpha = mix(vAlpha, clamp(light + 0.15, 0.0, 1.0), c) * dim * (1.0 - photo * step(dice, 0.75));
        vec4 view = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * view;
        gl_PointSize = size * (0.013 + light * 0.012 + sweep * 0.012) / -view.z;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vAlpha;
      void main() { float far = length(gl_PointCoord - 0.5) * 2.0; if (far > 1.0) discard; gl_FragColor = vec4(vColor, vAlpha * smoothstep(1.0, 0.35, far)); 
        #include <colorspace_fragment>
      }`,
  })
  const points = new Points(cloud, paint)
  points.frustumCulled = false
  scene.add(points)
  function size() {
    const scale = Math.min(devicePixelRatio, 2)
    renderer!.setPixelRatio(scale)
    renderer!.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  size()
  const part = (t: number, from: number, long: number) => Math.min(1, Math.max(0, (t - from) / long))
  return {
    size,
    draw(t: number) {
      look.time.value = t / 1.9
      look.photo.value = part(t, 11, 1.3)
      look.one.value = part(t, 1.3, 2.6)
      look.two.value = part(t, 6.2, 2.2)
      look.three.value = part(t, 10, 2.4)
      // On a narrow screen the shapes shrink to stay inside.
      const fit = 1 + (Math.min(1, camera.aspect * 1.12) - 1) * look.one.value
      const end = look.three.value * look.three.value * (3 - 2 * look.three.value)
      const high = camera.aspect < 0.8 ? 0.236 : 0.177
      points.scale.setScalar(fit * (1 - end * 0.18))
      points.position.y = high * look.one.value + end * 0.15
      look.size.value = innerHeight * renderer!.getPixelRatio() * 1.866 * (0.25 + fit * 0.75)
      // Points that sit closer together add up to white: they need less light each.
      look.dim.value = 1 - look.one.value * (1 - look.two.value) * (1 - fit) * 0.9 - end * (0.42 + (1 - fit) * 0.5)
      renderer!.render(scene, camera)
    },
    destroy() {
      cloud.dispose()
      paint.dispose()
      renderer!.dispose()
    },
  }
}
export type Symbiosis = NonNullable<Awaited<ReturnType<typeof createSymbiosis>>>
