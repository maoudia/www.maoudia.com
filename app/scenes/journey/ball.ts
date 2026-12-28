import { Quaternion, SphereGeometry, TorusGeometry, Vector3, type Scene } from 'three'
import { add, type Paints } from './paints'
import type { Road } from './road'
import { RADIUS, type Ride } from './rules'

export function createBall(scene: Scene, road: Road, paints: Paints) {
  const ball = add(scene, new SphereGeometry(RADIUS, 48, 32), paints.orange)
  add(ball, new TorusGeometry(RADIUS * 0.99, 0.09, 12, 60), paints.white).castShadow = false
  const turn = new Quaternion()
  return {
    position: ball.position,
    /** It turns as far as it went on the ground. A long jump to another stop does not count. */
    draw({ along, across, height }: Ride, dt: number) {
      const before = ball.position.clone()
      ball.position.copy(road.pointAt(along, across))
      ball.position.y += RADIUS + height
      const step = ball.position.clone().sub(before).setY(0)
      const far = step.length()
      if (!dt || far <= 0.0001 || far >= 5) return
      const axis = new Vector3(step.z, 0, -step.x).normalize()
      ball.quaternion.premultiply(turn.setFromAxisAngle(axis, far / RADIUS))
    },
  }
}
