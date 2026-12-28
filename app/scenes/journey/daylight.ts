// The sun, the sky and the fog. They follow the look of the site, and night falls behind the gate.
import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Vector3,
  type Scene,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { dressPaints, type Paints } from './paints'

const NIGHT = new Color('#0a1130')

function createSun() {
  const sun = new DirectionalLight('white', 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 })
  return sun
}

export function createDaylight(scene: Scene, renderer: WebGLRenderer, paints: Paints) {
  const sun = createSun()
  const sky = new HemisphereLight('white', 'white', 1.1)
  scene.add(sun, sun.target, sky)
  const toSun = new Vector3(0, 1, 0)
  const fog = new Color()
  /** How strong each light is before the night falls. */
  const base = { sun: 1, sky: 1, room: 0.4 }
  let reflections: Texture | undefined

  function dressSky(night: boolean) {
    const ground = cssColor('--ground')
    scene.background = null
    scene.fog = new Fog(ground, 60, 190)
    fog.copy(ground)
    reflections?.dispose()
    reflections = skyLight(renderer)
    scene.environment = reflections
    toSun.copy(sunDirection())
    toSun.y = Math.max(0.45, toSun.y)
    toSun.normalize()
    sky.color.copy(cssColor('--sky-a')).lerp(new Color('white'), 0.5)
    sky.groundColor.copy(cssColor('--sky-b'))
    Object.assign(base, night ? { sun: 1, sky: 0.6, room: 0.6 } : { sun: 1.9, sky: 0.95, room: 0.42 })
    sun.intensity = base.sun
    sky.intensity = base.sky
    scene.environmentIntensity = base.room
  }
  return {
    dress(night: boolean) {
      dressSky(night)
      dressPaints(paints, night)
    },
    /** `dusk` goes from 0 to 1. */
    darken(dusk: number) {
      ;(scene.fog as Fog).color.lerpColors(fog, NIGHT, dusk)
      sun.intensity = base.sun * (1 - dusk * 0.82)
      sky.intensity = base.sky * (1 - dusk * 0.7)
      scene.environmentIntensity = base.room * (1 - dusk * 0.5)
      for (const paint of [paints.orange, paints.blue])
        paint.emissiveIntensity = Math.max(paint.emissiveIntensity, dusk * 0.6)
    },
    /** The shadows are sharp around the ball only. */
    follow(ball: Vector3) {
      sun.position.copy(ball).addScaledVector(toSun, 50)
      sun.target.position.copy(ball)
    },
    destroy: () => reflections?.dispose(),
  }
}
