// The scene in 3D of a banner: its art, and the light of its look.
import { AmbientLight, DirectionalLight, HemisphereLight, Scene } from 'three'
import type { Banner } from '../model'
import type { Tones } from '../canvas/tones'
import { buildCity } from './city'
import { buildCubes } from './cubes'
import { buildDoor } from './door'
import { buildDuo } from './duo'
import { colorOf, createKit, type Kit, type Supplies } from './kit'
import { buildLoop } from './loop'
import { buildNetwork } from './network'
import { buildOrbit } from './orbit'
import { buildRings } from './rings'
import { buildScreen } from './screen'
import { buildSteps } from './steps'
import { buildWave } from './wave'

const BUILDERS: Record<Banner['scene'], (kit: Kit) => void> = {
  duo: buildDuo,
  orbit: buildOrbit,
  loop: buildLoop,
  door: buildDoor,
  city: buildCity,
  steps: buildSteps,
  cubes: buildCubes,
  network: buildNetwork,
  wave: buildWave,
  screen: buildScreen,
  rings: buildRings,
  shy: ({ symbiose }) => void symbiose(1.35, [0, 0, 0]),
}

function sunOf(tones: Tones, flat: boolean) {
  const sun = new DirectionalLight(tones.night ? '#c9dcff' : '#fff6e8', tones.night ? 1.4 : 2.5)
  sun.position.set(tones.sx * 4 || 0.5, 5, 5)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = flat ? 0 : 6
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 20 })
  return sun
}

function ambientLevel(flat: boolean, night: boolean) {
  if (flat) return 1.5
  return night ? 0.35 : 0.7
}

function buildSet(piece: Banner, tones: Tones, supplies: Supplies) {
  const kit = createKit(piece, tones, supplies)
  const { flat, night } = kit
  const scene = new Scene()
  const sun = sunOf(tones, flat)
  scene.environment = flat ? null : supplies.room
  scene.environmentIntensity = night ? 0.42 : 0.8
  if (piece.scene === 'city' && !night && !flat) {
    // White walls need less light than the other scenes.
    scene.environmentIntensity = 0.35
    sun.intensity = 1.9
  }
  scene.add(
    new AmbientLight('#ffffff', ambientLevel(flat, night)),
    new HemisphereLight(colorOf(tones.sky[0]), kit.ground, night ? 0.8 : 1.1),
    sun,
  )
  BUILDERS[piece.scene](kit)
  scene.add(kit.art)
  return {
    scene,
    dispose() {
      kit.dispose()
      sun.shadow.map?.dispose()
    },
  }
}

/** To build a scene is the slow part. The one of the large preview stays, so that a hand moves it smoothly. */
export function createSets(supplies: Supplies) {
  let kept: ({ name: string } & ReturnType<typeof buildSet>) | undefined
  const stays = () => {}
  return {
    take(piece: Banner, tones: Tones, keep = false) {
      const name = JSON.stringify([piece.scene, piece.mood, piece.look, tones])
      if (kept?.name === name) return { scene: kept.scene, fresh: false, done: stays }
      const set = buildSet(piece, tones, supplies)
      if (!keep) return { scene: set.scene, fresh: true, done: set.dispose }
      kept?.dispose()
      kept = { name, ...set }
      return { scene: set.scene, fresh: true, done: stays }
    },
    dispose: () => kept?.dispose(),
  }
}
