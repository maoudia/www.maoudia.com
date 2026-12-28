// The small things: the phone, the reader, the hub and the router.
import { CylinderGeometry, MeshBasicMaterial, TorusGeometry } from 'three'
import { add, box, QUARTER, type Materials, type Place } from './parts'

export function buildGadgets(place: Place, { black, blue, white, dark, steel }: Materials) {
  const phone = place('phone', [2.35, 0, 1.35], -0.3)
  add(phone, box(0.38, 0.045, 0.79, 0.02), black, [0, 0.025, 0])
  add(phone, box(0.34, 0.01, 0.73, 0.004), blue, [0, 0.05, 0])

  const reader = place('reader', [3.35, 0, 1.15], 0.18)
  add(reader, box(0.6, 0.05, 0.86, 0.02), black, [0, 0.03, 0])
  add(reader, box(0.48, 0.01, 0.64, 0.004), white, [0, 0.058, -0.05])
  for (let i = 0; i < 6; i++)
    add(reader, box(0.36 - (i % 3) * 0.05, 0.006, 0.03, 0.002), dark, [-0.01, 0.067, -0.3 + i * 0.09])

  const hub = place('hub', [-1.65, 0, 0.35], 0.3)
  add(hub, box(0.56, 0.08, 0.2, 0.03), steel, [0, 0.045, 0])
  for (let i = 0; i < 3; i++) add(hub, box(0.09, 0.03, 0.02, 0.005), black, [-0.16 + i * 0.15, 0.045, 0.1])

  const router = place('router', [-3.55, 0, -1.4])
  const light = new MeshBasicMaterial({ color: '#5fb0ff', toneMapped: false })
  add(router, new CylinderGeometry(0.27, 0.27, 0.34, 48), white, [0, 0.17, 0])
  add(router, new TorusGeometry(0.272, 0.016, 10, 48), light, [0, 0.17, 0]).rotation.x = QUARTER
}
