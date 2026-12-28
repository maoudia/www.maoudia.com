// The seven stations of the line, from the idea to the launch.
import { CapsuleGeometry, CylinderGeometry, Group, TorusGeometry, type Scene, type Sprite } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Crew } from './crew'
import { stationX } from './layout'
import type { Materials } from './materials'
import { add } from './mesh'

const REVIEW = 5

/** The specification: a page between a person and an agent. */
function buildSpecification(station: Group, { white, ink, orange }: Materials, crew: Crew) {
  crew.addPerson(station, -1.9, -2.3)
  crew.addAgent(station, 1.9, -2.4)
  add(station, new RoundedBoxGeometry(2.1, 2.7, 0.14, 4, 0.08), white, [0, 1.75, -2.5])
  ;[1.1, 1.5, 1.3, 1.5, 0.8].forEach((width, i) => {
    const words = new RoundedBoxGeometry(width, 0.13, 0.06, 2, 0.03)
    add(station, words, i ? ink : orange, [-0.75 + width / 2, 2.65 - i * 0.42, -2.4])
  })
}

function buildWorkshop(station: Group, crew: Crew) {
  crew.addAgent(station, -1.7, -2.5, 1.75)
  crew.addAgent(station, 1.7, -2.5, 1.75)
  crew.addAgent(station, -2.5, 2.3, 0.75)
  crew.addAgent(station, 2.5, 2.3, 0.75)
}

/** An arch with two lights that say if the app passes. */
function buildTestArch(station: Group, { white, signal }: Materials, crew: Crew) {
  const arches = [
    add(station, new TorusGeometry(2.05, 0.3, 24, 80, Math.PI), white, [0, 0.1, 0]),
    add(station, new TorusGeometry(2.05, 0.1, 16, 80, Math.PI), signal, [0.27, 0.1, 0]),
    add(station, new TorusGeometry(2.05, 0.1, 16, 80, Math.PI), signal, [-0.27, 0.1, 0]),
  ]
  for (const arch of arches) arch.rotation.y = Math.PI / 2
  crew.addAgent(station, 0, -3.1, 2.1)
}

function buildShield(station: Group, { orange, blue }: Materials) {
  const shield = new Group()
  shield.position.y = 1.7
  station.add(shield)
  for (let i = 0; i < 3; i++)
    add(shield, new TorusGeometry(1.95 + i * 0.16, 0.07, 12, 80), i % 2 ? orange : blue).rotation.set(
      i * 1.05,
      i * 0.8,
      0,
    )
  return shield
}

/** A person decides, and the barrier opens. */
function buildReview(station: Group, { ink, orange }: Materials, crew: Crew) {
  const barrier = new Group()
  crew.addPerson(station, -0.9, -2.5)
  add(station, new CylinderGeometry(0.2, 0.26, 1.7, 20), ink, [1.7, 0.5, -1.75])
  barrier.position.set(1.7, 1.25, -1.75)
  station.add(barrier)
  add(barrier, new RoundedBoxGeometry(0.2, 0.2, 3.6, 3, 0.09), orange, [0, 0, 1.8])
  return barrier
}

function buildRocket(station: Group, { ink, white, orange }: Materials) {
  const rocket = new Group()
  add(station, new CylinderGeometry(1.9, 2.1, 0.3, 64), ink, [0, 0.25, 0])
  rocket.position.y = 0.5
  station.add(rocket)
  for (const side of [-1, 1]) {
    add(rocket, new CapsuleGeometry(0.32, 1.5, 8, 24), white, [side * 1.65, 1.2, -0.3])
    add(rocket, new CylinderGeometry(0.2, 0.36, 0.4, 20), orange, [side * 1.65, 0.1, -0.3])
  }
  return rocket
}

export function buildStations(scene: Scene, count: number, materials: Materials, crew: Crew) {
  const stations = Array.from({ length: count }, (_, i) => {
    const station = new Group()
    station.position.x = stationX(i)
    scene.add(station)
    return station
  })
  crew.addPerson(stations[0]!, -1.3, -2.4)
  crew.addPerson(stations[0]!, 0.9, -2.7)
  buildSpecification(stations[1]!, materials, crew)
  buildWorkshop(stations[2]!, crew)
  buildTestArch(stations[3]!, materials, crew)
  return {
    stations,
    shield: buildShield(stations[4]!, materials),
    barrier: buildReview(stations[REVIEW]!, materials, crew),
    rocket: buildRocket(stations[6]!, materials),
  }
}

/** The names over the stations. They take the colours of the look: a person decides at the first one and at the review. */
export function createSigns(stations: Group[], names: string[]) {
  let signs: Sprite[] = []
  let painted = ''
  const clear = () => {
    for (const sign of signs) {
      sign.material.map?.dispose()
      sign.material.dispose()
      sign.removeFromParent()
    }
  }
  return {
    paint(person: string, key: string) {
      if (painted === person + key) return
      painted = person + key
      clear()
      signs = names.map((text, i) => {
        const decided = i === 0 || i === REVIEW
        const sign = label(text, 0.62, decided ? '#1a0d02' : '#fff', decided ? person : key)
        sign.position.set(0, 4.55, -1.8)
        stations[i]!.add(sign)
        return sign
      })
    },
  }
}
