// One island beside the road for each stop, with its years above.
import { CylinderGeometry, Group, type Scene, type Sprite } from 'three'
import { buildings, type Moving, type Site } from './buildings'
import { add } from './paints'
import type { Road } from './road'
import type { Stop } from './rules'

export function createIslands(scene: Scene, road: Road, stops: Stop[], shared: Pick<Site, 'paints' | 'little'>) {
  const moving: Moving = { turning: [], pulsing: [] }
  const plate = new CylinderGeometry(7.6, 6.6, 1.2, 72)
  const names: Sprite[] = []

  stops.forEach(({ world, years }, i) => {
    const { at, side, ahead } = road.frame(road.at[i]!)
    const spot = at.clone().addScaledVector(side, world === 'gate' ? 0 : 11.6)
    const group = new Group()
    group.position.set(spot.x, at.y - 0.9, spot.z)
    scene.add(group)
    if (world !== 'gate') {
      add(group, plate, shared.paints.white, [0, -0.6, 0]).castShadow = false
      group.lookAt(at.x - ahead.x * 14, at.y - 0.9, at.z - ahead.z * 14)
      buildings[world]({ ...shared, ...moving, group })
    }
    const name = label(years, 2, '#fff', i === 0 ? '#e8540a' : '#17233d')
    name.position.set(spot.x, at.y + (world === 'gate' ? 11 : 12.4), spot.z)
    scene.add(name)
    names.push(name)
  })

  return {
    /** The years of the last stop leave the sky to the fireworks. */
    hideLastName() {
      names.at(-1)!.visible = false
    },
    draw(time: number) {
      for (const { mesh, speed } of moving.turning) mesh.rotation.y = time * speed
      moving.pulsing.forEach((mesh, i) => mesh.scale.setScalar(1 + Math.sin(time * 2 - i * 0.9) * 0.05))
    },
  }
}
