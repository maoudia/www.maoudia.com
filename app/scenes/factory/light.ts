// The sun of the hall. It stays over the work, so that the shadows stay sharp.
import { DirectionalLight, HemisphereLight, Vector3, type Scene } from 'three'

export function createLight(scene: Scene) {
  const sun = new DirectionalLight('white', 2)
  const sky = new HemisphereLight('white', '#c9d3ea', 1)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 })
  scene.add(sun, sun.target, sky)
  const toSun = new Vector3(0, 1, 0)
  return {
    /** Never so low that the hall stays in the dark. */
    dress(night: boolean) {
      toSun.copy(sunDirection())
      toSun.y = Math.max(0.6, toSun.y)
      toSun.z = Math.max(0.3, toSun.z)
      toSun.normalize()
      sun.intensity = night ? 1 : 2
    },
    follow(x: number) {
      sun.position.set(x, 0, 0).addScaledVector(toSun, 26)
      sun.target.position.set(x, 0, 0)
    },
  }
}
