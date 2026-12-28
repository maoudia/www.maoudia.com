// Who works here: people, agents, and the carrier that feeds the stations.
import { CapsuleGeometry, CylinderGeometry, Group, MeshStandardMaterial, SphereGeometry, type Object3D } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { carrierAt, FLOOR } from './layout'
import type { Materials } from './materials'
import { add, addCrate } from './mesh'

type Looks = ReturnType<typeof personOf>
const skinPaint = (color: string) => new MeshStandardMaterial({ color, roughness: 0.7 })

/** A face, some hair, sometimes a beard, and a hard hat for everybody. */
function addHead(to: Object3D, { white, visor }: Materials, looks: Looks) {
  const hair = skinPaint(looks.hair)
  add(to, new SphereGeometry(0.36, 24, 18), skinPaint(looks.skin), [0, 1.9, 0])
  if (looks.back) add(to, new CapsuleGeometry(0.3, 0.3, 8, 20), hair, [0, 1.75, -0.17])
  else if (looks.top) add(to, new SphereGeometry(0.375, 24, 18), hair, [0, 1.94, -0.05])
  if (looks.beard) add(to, new SphereGeometry(0.3, 20, 14), hair, [0, 1.75, 0.1])
  add(to, new SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), white, [0, 1.98, 0])
  add(to, new CylinderGeometry(0.5, 0.52, 0.05, 32), white, [0, 1.99, 0.06])
  for (const side of [-1, 1]) add(to, new SphereGeometry(0.045, 10, 8), visor, [side * 0.13, 1.89, 0.34])
}

function buildPerson(materials: Materials, looks: Looks) {
  const { orange } = materials
  const person = new Group()
  add(person, new CapsuleGeometry(0.42, 0.75, 8, 24), orange, [0, 0.8, 0])
  addHead(person, materials, looks)
  for (const side of [-1, 1])
    add(person, new CapsuleGeometry(0.12, 0.55, 6, 14), orange, [side * 0.5, 0.95, 0.2]).rotation.set(
      -0.7,
      0,
      side * 0.18,
    )
  return person
}

/** The hands work when the app is in front of the agent. */
function moveHands(agent: Object3D, beat: number, atWork: boolean) {
  agent.children.forEach((hand, side) => {
    // The first child is the body.
    if (!side) return
    const x = (side === 1 ? -1 : 1) * (atWork ? 0.95 : 1.18)
    const y = (atWork ? -0.25 : -0.6) + Math.sin(beat + side * Math.PI) * (atWork ? 0.28 : 0.06)
    hand.position.set(x, y, atWork ? 0.95 : 0.45)
  })
}

export function createCrew(materials: Materials) {
  // Another crew at each visit.
  const first = 1 + Math.floor(Math.random() * 9999)
  const symbiose = littleSymbiose()
  const agents: Group[] = []
  const people: Group[] = []
  return {
    addPerson(station: Group, x: number, z: number) {
      const person = buildPerson(materials, personOf(first + people.length))
      person.position.set(x, FLOOR, z)
      person.scale.set(1, 0.92 + ((first + people.length * 3) % 5) * 0.04, 1)
      station.add(person)
      people.push(person)
    },
    /** An agent is a Symbiose that floats beside the line. The ones in front turn a little towards the visitor. */
    addAgent(station: Group, x: number, z: number, y = 1.55) {
      const agent = symbiose.make(0.72)
      agent.position.set(x, y, z)
      agent.rotation.y = z > 0 ? -Math.sign(x) * 0.9 : -x * 0.22
      agent.userData.y = y
      station.add(agent)
      agents.push(agent)
    },
    /** Everybody moves a little, and more at the station at work. */
    move(time: number, busy: Group | undefined) {
      agents.forEach((agent, i) => {
        const atWork = agent.parent === busy
        const beat = time * (atWork ? 7 : 1.6) + i * 1.7
        agent.position.y = agent.userData.y + Math.sin(time * 1.6 + i * 2.1) * 0.09
        agent.rotation.z = Math.sin(beat * 0.5) * (atWork ? 0.09 : 0.03)
        moveHands(agent, beat, atWork)
      })
      people.forEach((person, i) => {
        person.position.y = FLOOR + Math.abs(Math.sin(time * (person.parent === busy ? 5 : 1.8) + i)) * 0.1
      })
    },
    destroy: symbiose.destroy,
  }
}
export type Crew = ReturnType<typeof createCrew>

/** The carrier is an agent too, with the same eyes. */
export function buildCarrier(scene: Object3D, materials: Materials) {
  const { blue, visor, eyes, ink } = materials
  const carrier = new Group()
  scene.add(carrier)
  carrier.position.set(0, FLOOR, 3.1)
  add(carrier, new RoundedBoxGeometry(1.7, 0.5, 1.05, 4, 0.16), blue, [0, 0.42, 0])
  const face = add(carrier, new RoundedBoxGeometry(0.1, 0.3, 0.72, 3, 0.05), visor, [0.84, 0.46, 0])
  for (const z of [-0.16, 0.16]) add(face, new CapsuleGeometry(0.045, 0.08, 4, 10), eyes, [0.05, 0, z])
  for (const x of [-0.5, 0.5])
    for (const z of [-0.45, 0.45])
      add(carrier, new CylinderGeometry(0.19, 0.19, 0.14, 20), ink, [x, 0.19, z]).rotation.x = Math.PI / 2
  addCrate(carrier, materials, [-0.3, 0.67, 0], 0.6)
  return {
    move(time: number) {
      const { x, turn } = carrierAt(time)
      carrier.position.x = x
      carrier.rotation.y = turn
    },
  }
}
