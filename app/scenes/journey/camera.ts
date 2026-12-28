// The camera follows the ball, turns to the islands, and looks up at the sky behind the gate.
import { Vector3, type PerspectiveCamera } from 'three'
import type { Square } from './gate'
import type { Road } from './road'
import { share, type Ride } from './rules'

export function createChase(camera: PerspectiveCamera, road: Road, square: Square) {
  const eye = new Vector3()
  const focus = new Vector3()
  const isTall = () => camera.aspect < 0.8

  /** Behind the ball. When it slows down at an island, the view opens on that side. */
  function behind({ along, across, speed }: Ride) {
    const { at, side } = road.frame(along)
    const near = road.at.findIndex((stop) => Math.abs(stop - along) < 11)
    const calm = Math.max(0, 1 - Math.abs(speed) / 9)
    const tall = isTall()
    const back = road.pointAt(along - (tall ? 15 : 12), across * 0.55).setY(at.y + (tall ? 8.5 : 6.2) + calm * 1.2)
    const look = road.pointAt(along + 7, across * 0.4).setY(at.y + 2.2)
    if (near > 0 && near < road.at.length - 1) {
      look.addScaledVector(side, 3.4 * calm)
      back.addScaledVector(side, -2.6 * calm)
    }
    return { back, look }
  }
  function lookUp(along: number, back: Vector3, look: Vector3) {
    const { group } = square.finale
    const tall = isTall()
    const up = share((along - road.last) / (road.length - 8 - road.last)) ** 2
    const stand = square.at
      .clone()
      .addScaledVector(square.ahead, tall ? -22 : -15)
      .setY(square.at.y + 5)
    back.lerp(stand, up)
    look.lerp(group.position.clone().setY(square.high + (tall ? -1 : 5.5)), up)
    if (!tall) return
    // A narrow screen sees wider, and the sentence shrinks to stay inside.
    camera.fov = 48 + 20 * up
    camera.updateProjectionMatrix()
    group.scale.setScalar(Math.min(1, camera.aspect * 1.9))
  }
  return {
    /** Is there at once, without the way. */
    jump: (along: number) => eye.copy(road.pointAt(along - 12, 0)),
    draw(ride: Ride, dt: number) {
      const { back, look } = behind(ride)
      if (ride.opening) lookUp(ride.along, back, look)
      const ease = dt ? 1 - Math.exp(-dt * 4.2) : 1
      eye.lerp(back, ease)
      focus.lerp(look, ease)
      camera.position.copy(eye)
      camera.lookAt(focus)
    },
  }
}
