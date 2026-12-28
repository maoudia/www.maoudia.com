// Strengths on the road, then the tasks the agents share. The ball or an agent takes them.
import {
  Group,
  IcosahedronGeometry,
  Mesh,
  SphereGeometry,
  type Material,
  type Scene,
  type Sprite,
  Vector3,
} from 'three'
import type { Paints } from './paints'
import type { Road } from './road'
import { gemPlaces, helpersStop, share, taskPlaces, type Ride, type Stop } from './rules'

export interface Orb {
  along: number
  across: number
  /** A task has no name. */
  name?: string
  mesh: Group
  /** From 0, on the road, to 1, gone. */
  taken: number
  from: Vector3
}

const reached = (orb: Orb, ride: Ride) =>
  !orb.taken && Math.abs(orb.along - ride.along) < 1.5 && Math.abs(orb.across - ride.across) < 1.5 && ride.height < 2

/** It turns, and its name fades in as the ball comes. */
function wait({ mesh, along }: Orb, ride: Ride, time: number) {
  mesh.children[0]!.rotation.y = time * 1.4 + along
  const tag = mesh.children[1] as Sprite | undefined
  if (tag) tag.material.opacity = share((30 - (along - ride.along)) / 8)
}
/** It jumps into the ball and gets smaller. */
function fly(orb: Orb, ball: Vector3, dt: number) {
  const { mesh, from } = orb
  orb.taken = Math.min(1, orb.taken + dt * 2.6)
  mesh.position.lerpVectors(from, ball, orb.taken ** 2)
  mesh.position.y += Math.sin(orb.taken * Math.PI) * 1.6
  mesh.scale.setScalar(Math.max(0.001, 1 - orb.taken))
  mesh.visible = orb.taken < 1
}

/** Puts all the orbs on the road. */
function layOrbs(scene: Scene, road: Road, stops: Stop[], paints: Paints) {
  const gem = new IcosahedronGeometry(0.5, 0)
  const dot = new SphereGeometry(0.42, 20, 14)
  const place = ({ along, across, name }: Pick<Orb, 'along' | 'across' | 'name'>, material: Material): Orb => {
    const mesh = new Group()
    mesh.position.copy(road.pointAt(along, across))
    mesh.position.y += 1.15
    const body = new Mesh(name === undefined ? dot : gem, material)
    body.castShadow = true
    mesh.add(body)
    if (name !== undefined) {
      const tag = label(name, 0.82, '#17233d', 'rgba(255,255,255,.94)')
      tag.position.y = 1.15
      mesh.add(tag)
    }
    scene.add(mesh)
    return { along, across, name, mesh, taken: 0, from: new Vector3() }
  }
  const gems = gemPlaces(stops, road.at).map((one) => place(one, one.cool ? paints.blue : paints.orange))
  const joinAt = helpersStop(stops)
  const tasks = joinAt > 0 ? taskPlaces(road.at[joinAt]!).map((one) => place(one, paints.glass)) : []
  return { gems, tasks }
}

export function createOrbs(scene: Scene, road: Road, stops: Stop[], paints: Paints) {
  const { gems, tasks } = layOrbs(scene, road, stops, paints)
  const all = [...gems, ...tasks]
  const collected: string[] = []
  const take = (orb: Orb) => {
    orb.taken = 0.001
    orb.from.copy(orb.mesh.position)
    if (orb.name !== undefined) collected.push(orb.name)
  }
  return {
    total: gems.length,
    tasks,
    collected,
    take,
    /** The lane of the next strength, when it is close. */
    nextLane: ({ along }: Ride) => gems.find((orb) => !orb.taken && orb.along > along && orb.along < along + 9)?.across,
    move(ride: Ride, ball: Vector3, dt: number, time: number) {
      for (const orb of all) {
        if (reached(orb, ride)) take(orb)
        if (!orb.taken) wait(orb, ride, time)
        else if (orb.taken < 1) fly(orb, ball, dt)
      }
    },
    /** Without motion, everything behind the ball is already taken. */
    takeBehind(along: number) {
      for (const orb of all) {
        if (orb.taken || orb.along >= along) continue
        take(orb)
        orb.taken = 1
        orb.mesh.visible = false
      }
    },
  }
}
export type Orbs = ReturnType<typeof createOrbs>
