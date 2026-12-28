import { CatmullRomCurve3, Color, Float32BufferAttribute, TubeGeometry, Vector3 } from 'three'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

/** A closed figure of eight. Each thread is a little larger than the one before. */
function pathOf(thread: number) {
  const scale = 0.62 + thread * 0.055
  const points = Array.from({ length: 160 }, (_, i) => {
    const angle = (i / 160) * 2 * Math.PI
    const near = 1 + Math.sin(angle) ** 2
    return new Vector3(
      (Math.cos(angle) / near) * 1.12 * scale,
      ((Math.sin(angle) * Math.cos(angle)) / near) * 1.5 * scale,
      Math.sin(angle) * 0.22 + (thread - 4) * 0.012,
    )
  })
  return new CatmullRomCurve3(points, true)
}

/** Orange on the side of the person, blue on the side of the agent. */
function colorThread(shape: TubeGeometry, middle: string) {
  const [from, mid, to] = [new Color('#ff7a1a'), new Color(middle), new Color('#3f87ff')]
  const places = shape.getAttribute('position')
  const ink: number[] = []
  const color = new Color()
  for (let i = 0; i < places.count; i++) {
    const share = Math.min(1, Math.max(0, places.getX(i) / 1.5 + 0.5))
    if (share > 0.5) color.copy(mid).lerp(to, share * 2 - 1)
    else color.copy(from).lerp(mid, share * 2)
    ink.push(color.r, color.g, color.b)
  }
  shape.setAttribute('color', new Float32BufferAttribute(ink, 3))
}

/** Eight threads that go from the person to the agent and back. */
export function buildLoop({ art, ball, flat, put, skin, symbiose }: Kit) {
  for (let i = 0; i < 8; i++) {
    const shape = new TubeGeometry(pathOf(i), 320, 0.0215, 14, true)
    colorThread(shape, flat ? '#7c5cff' : '#d77bff')
    put(shape, skin('#ffffff', { vertexColors: true }))
  }
  symbiose(0.62, [-0.62, 0.03, 0.3])
  ball(0.085, BLUE, [0.62, 0, 0.1])
  ball(0.05, ORANGE, [0.93, 0.42, 0.2])
  ball(0.035, BLUE, [-0.98, -0.42, 0.2])
  ball(0.03, ORANGE, [0.12, 0.44, 0])
  art.rotation.set(-0.12, 0.2, -0.05)
  art.scale.setScalar(1.12)
}
