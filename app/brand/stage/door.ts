import {
  BoxGeometry,
  CanvasTexture,
  Group,
  MeshBasicMaterial,
  PlaneGeometry,
  PointLight,
  ShadowMaterial,
  SphereGeometry,
  SRGBColorSpace,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { BLUE, ORANGE } from '../canvas/tones'
import type { Kit } from './kit'

/** The frame, the light behind it, and the leaf that is wide open. */
function buildFrame({ art, keep, put, skin }: Kit) {
  const wood = skin('#d9480f')
  const frame = skin(ORANGE)
  const panel = skin('#f97a35')
  const glow = keep(new MeshBasicMaterial({ color: '#ffe2b0', toneMapped: false }))
  put(new BoxGeometry(0.72, 1.3, 0.01), glow, [-0.12, 0.03, -0.06]).castShadow = false
  for (const [w, h, x, y] of [
    [0.1, 1.42, -0.52, 0.04],
    [0.1, 1.42, 0.28, 0.04],
    [0.9, 0.1, -0.12, 0.71],
  ] as const)
    put(new RoundedBoxGeometry(w, h, 0.16, 4, 0.035), frame, [x, y, 0])
  const leaf = new Group()
  leaf.position.set(-0.47, 0.02, 0.05)
  leaf.rotation.y = -2.2
  art.add(leaf)
  leaf.add(put(new RoundedBoxGeometry(0.7, 1.3, 0.06, 4, 0.02), wood, [0.35, 0, 0]))
  for (const y of [0.3, -0.32]) leaf.add(put(new RoundedBoxGeometry(0.46, 0.46, 0.05, 4, 0.02), panel, [0.35, y, 0.02]))
  leaf.add(put(new SphereGeometry(0.045, 24, 16), skin(BLUE), [0.62, -0.02, 0.07]))
}

/** The light that falls on the floor, as a picture. */
function beamPicture() {
  const board = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const pen = board.getContext('2d')!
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
  const texture = new CanvasTexture(board)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function buildFloor({ art, keep, night, put }: Kit) {
  const lit = keep(
    new MeshBasicMaterial({
      map: beamPicture(),
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      opacity: night ? 0.9 : 0.75,
    }),
  )
  const spill = put(new PlaneGeometry(2.1, 1.5), lit, [-0.12, -0.655, 0.72])
  spill.rotation.x = -Math.PI / 2
  spill.castShadow = spill.receiveShadow = false
  const shade = keep(new ShadowMaterial({ opacity: night ? 0.4 : 0.2 }))
  const floor = put(new PlaneGeometry(12, 8), shade, [0, -0.665, 1])
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = false
  const lamp = new PointLight('#ffb45c', 5, 5)
  lamp.position.set(-0.1, 0.2, 0.45)
  art.add(lamp)
}

/** An open door, with Symbiose on the threshold. */
export function buildDoor(kit: Kit) {
  const { art, ball, symbiose } = kit
  buildFrame(kit)
  buildFloor(kit)
  symbiose(0.78, [0.34, -0.22, 0.75])
  ball(0.05, ORANGE, [0.95, -0.6, 0.6])
  ball(0.075, BLUE, [1.12, -0.58, 0.3])
  art.rotation.set(0.14, -0.12, 0)
  art.scale.setScalar(0.7)
  art.position.set(0.12, 0.02, 0)
}
