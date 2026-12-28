// The monitor, the laptop, the keyboard and the mouse.
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
} from 'three'
import { add, box, type Materials, type Place } from './parts'
import { KEYS, keyAt, keyWarmth } from './rules'
import { editor, terminal } from './screens'

export function buildMonitor(place: Place, { steel, black }: Materials) {
  const monitor = place('monitor', [0, 0, -0.95])
  add(monitor, box(1.5, 0.07, 0.95, 0.03), steel, [0, 0.035, 0])
  add(monitor, box(0.18, 1.1, 0.12, 0.05), steel, [0, 0.55, -0.2])
  add(monitor, box(3.7, 2.15, 0.12, 0.05), black, [0, 1.75, 0])
  add(monitor, new BoxGeometry(3.54, 1.99, 0.01), editor(), [0, 1.75, 0.065]).castShadow = false
}

export function buildLaptop(place: Place, { steel, black, white }: Materials) {
  const laptop = place('laptop', [-2.85, 0, -0.15], 0.42)
  add(laptop, box(1.55, 0.07, 1.1, 0.03), steel, [0, 0.05, 0])
  add(laptop, box(1.32, 0.012, 0.5, 0.004), black, [0, 0.09, -0.16])
  add(laptop, box(0.55, 0.01, 0.34, 0.004), white, [0, 0.088, 0.33])
  const lid = new Group()
  lid.position.set(0, 0.08, -0.54)
  lid.rotation.x = -0.3
  laptop.add(lid)
  add(lid, box(1.55, 1.06, 0.045, 0.02), steel, [0, 0.53, 0])
  add(lid, new BoxGeometry(1.47, 0.95, 0.005), terminal(), [0, 0.54, 0.026])
}

/** A wave of the two colours runs over the keys. */
export function buildKeyboard(place: Place, { black }: Materials) {
  const keyboard = place('keyboard', [0, 0, 0.85])
  add(keyboard, box(2.3, 0.1, 0.78, 0.05), black, [0, 0.05, 0])
  const keys = new InstancedMesh(
    box(0.125, 0.05, 0.12, 0.02),
    new MeshStandardMaterial({ roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12 }),
    KEYS,
  )
  const key = new Object3D()
  for (let i = 0; i < KEYS; i++) {
    key.position.set(...keyAt(i))
    key.updateMatrix()
    keys.setMatrixAt(i, key.matrix)
  }
  keyboard.add(keys)
  const tone = new Color()
  const warm = new Color('#ff7a2f')
  const cold = new Color('#3b82f6')
  return {
    glow(time: number) {
      for (let i = 0; i < KEYS; i++) keys.setColorAt(i, tone.copy(warm).lerp(cold, keyWarmth(i, time)))
      keys.instanceColor!.needsUpdate = true
    },
    destroy: () => keys.dispose(),
  }
}

export function buildMouse(place: Place, { dark, orange }: Materials) {
  const mouse = place('mouse', [1.65, 0, 0.9], -0.25)
  const body = add(mouse, new SphereGeometry(0.27, 32, 24), dark, [0, 0.2, 0])
  body.scale.set(0.75, 0.95, 1.3)
  body.rotation.z = -0.5
  add(mouse, new CylinderGeometry(0.045, 0.045, 0.05, 16), orange, [0.06, 0.38, -0.2]).rotation.z = 1.1
}
