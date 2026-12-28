// Three agents that join on the road and take the tasks the ball cannot.
import type { Scene, Vector3 } from 'three'
import type { Orb, Orbs } from './orbs'
import type { Road } from './road'

export function createHelpers(scene: Scene, road: Road, orbs: Orbs, little: ReturnType<typeof littleSymbiose>) {
  const helpers = [0, 1, 2].map(() => {
    const mesh = little.make(0.6)
    scene.add(mesh)
    mesh.visible = false
    return { mesh, target: undefined as Orb | undefined }
  })
  let joined = false
  const freeTask = (along: number) =>
    orbs.tasks.find(
      (orb) =>
        !orb.taken &&
        orb.along > along - 3 &&
        orb.along < along + 16 &&
        !helpers.some((helper) => helper.target === orb),
    )
  /** Without a task, they float around the ball. */
  const home = (i: number, along: number, ball: Vector3, time: number) =>
    road
      .pointAt(along + 2.4 + Math.sin(time * 1.3 + i * 2) * 0.6, (i - 1) * 2.3)
      .setY(ball.y + 0.5 + Math.sin(time * 2.4 + i * 2) * 0.35)
  return {
    joined: () => joined,
    /** They come from the island of this stop. */
    join(along: number) {
      joined = true
      const from = road.pointAt(along, 8)
      for (const { mesh } of helpers) {
        mesh.visible = true
        mesh.position.set(from.x, from.y + 5, from.z)
      }
    },
    move(along: number, ball: Vector3, dt: number, time: number) {
      if (!joined) return
      helpers.forEach((helper, i) => {
        if (helper.target?.taken) helper.target = undefined
        helper.target ??= freeTask(along)
        const { mesh, target } = helper
        const to = target ? target.mesh.position : home(i, along, ball, time)
        mesh.position.lerp(to, 1 - Math.exp(-dt * (target ? 6.5 : 4)))
        if (target && mesh.position.distanceTo(target.mesh.position) < 0.8) orbs.take(target)
      })
    },
  }
}
