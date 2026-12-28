// The sun and the sky on the desk, and the glow of the monitor at night.
import { DirectionalLight, HemisphereLight, PointLight, type Group, type Scene } from 'three'

export function createLight(scene: Scene, top: Group) {
  const sun = new DirectionalLight('white', 2)
  const sky = new HemisphereLight('white', '#c9d3ea', 1)
  const lamp = new PointLight('#7fb0ff', 0, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 5
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 })
  scene.add(sun, sun.target, sky)
  lamp.position.set(0, 1.7, 0.7)
  top.add(lamp)
  return {
    dress(night: boolean) {
      sky.intensity = night ? 0.45 : 1
      lamp.intensity = night ? 14 : 0
      // Never so low that the shadows leave the rug.
      const at = sunDirection()
      at.y = Math.max(0.55, at.y)
      at.z = Math.max(0.35, at.z)
      sun.position.copy(at.normalize()).multiplyScalar(20)
      sun.intensity = night ? 0.7 : 2
    },
  }
}
