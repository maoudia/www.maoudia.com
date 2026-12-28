// The library as one scene: the books, their case, the sky and the lights.
import {
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  type Texture,
  type WebGLRenderer,
} from 'three'
import { createArranger } from './arranger'
import { createBooks, lightBook, moveBook, writePage, type Item, type loadCover } from './books'
import { createFurniture } from './furniture'
import { DEEP, distanceOf, easing, facing, FOV, shortest, TALL, VIEW } from './layouts'
import { mix } from './paint'
import { createSky } from './sky'
import type { Reading } from './state'

type Covers = Awaited<ReturnType<typeof loadCover>>[]

function createLights(scene: Scene) {
  const lamp = new DirectionalLight('#fff0dd', 2.3)
  const rim = new DirectionalLight('#6ea8ff', 1.1)
  const dome = new HemisphereLight('#b9ccff', '#3a2415', 0.85)
  lamp.position.set(3, 7, 12)
  rim.position.set(-9, 2, 4)
  scene.add(lamp, rim, dome)
  return (day: boolean, agent: string) => {
    lamp.intensity = day ? 2.6 : 2.3
    dome.intensity = day ? 1.7 : 0.85
    rim.color.set(mix(agent, '#ffffff', 0.35))
  }
}

/** Looks at the whole arrangement. Closer, it goes where the pointer is. */
function createCamera(reading: Reading) {
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200)
  camera.position.z = 44
  const way = new Vector3()
  const aim = new Vector3()
  const size = { x: 14, y: 12 }
  return {
    camera,
    size,
    move(ease: number, still: boolean) {
      const { lookX, lookY, near, mode } = reading
      const reach = 1 - 1 / near
      const x = ((lookX * size.x) / 2) * reach
      const y = ((-lookY * size.y) / 2) * reach
      const far = distanceOf(mode, size, camera.aspect) / near
      camera.position.lerp(way.set((still ? 0 : lookX * 1.6) + x, (still ? 0 : -lookY * 1.1) + y, far), ease)
      aim.lerp(way.set(x, y, 0), ease)
      camera.lookAt(aim)
    },
    /** Where the open book floats, in the space of `world`. Its spine stays near the middle, so that both sides fit. */
    readingPlace(world: Group) {
      const tight = Math.max(0.5, 0.86 * Math.min(1, camera.aspect * 0.62) ** 0.4)
      const place = new Vector3(DEEP / 2 - 0.2, 0.38, -TALL / (0.66 * tight * VIEW))
      camera.updateMatrixWorld()
      return world.worldToLocal(camera.localToWorld(place))
    },
  }
}

export function createRoom(books: Book[], covers: Covers, lang: 'en' | 'fr', reading: Reading) {
  const scene = new Scene()
  const world = new Group()
  scene.add(world)
  const dressLights = createLights(scene)
  const style = { lang, font: getComputedStyle(document.body).fontFamily }
  const items = createBooks(world, books, covers, style.font)
  const furniture = createFurniture(world)
  const sky = createSky(scene, world, items, style)
  const { camera, size, move: moveCamera, readingPlace } = createCamera(reading)
  const { fill, twist } = createArranger({ items, furniture, sky, camera, reading })
  let reflections: Texture | undefined
  let day = false
  let clock = 0

  function passTime(dt: number) {
    clock += dt
    sky.turn(dt * 0.008)
    if (reading.picked < 0 && reading.mode !== 'shelf' && !reading.held) reading.spin += dt * 0.08
  }
  /** A book of the sky floats and faces the reader. The one under the mouse comes forward. */
  function resting({ at, yaw }: Item, i: number) {
    const galaxy = reading.mode === 'galaxy'
    const float = galaxy ? Math.sin(clock * 0.8 + i) * 0.16 : 0
    const place = at.clone().add(new Vector3(0, float, i === reading.over ? 0.75 : 0))
    return { at: place, yaw: galaxy ? facing(world.rotation.y) : yaw, open: false }
  }
  function moveBooks(dt: number) {
    const opened = { at: readingPlace(world), yaw: facing(world.rotation.y) + 0.1, open: true }
    items.forEach((item, i) => {
      moveBook(item, i, i === reading.picked ? opened : resting(item, i), dt)
      sky.follow(i, item.mesh.position)
    })
  }

  return {
    scene,
    camera,
    items,
    /** `size` is what the camera has to fit. */
    arrange() {
      furniture.group.visible = reading.mode === 'shelf'
      Object.assign(size, fill())
      sky.reveal(reading.mode, day)
    },
    /** A library that made several turns comes back the short way. */
    unwind() {
      world.rotation.y = shortest(world.rotation.y)
    },
    move(seconds: number, still: boolean) {
      const { mode } = reading
      const dt = still ? Infinity : seconds
      const ease = easing(dt, 5)
      if (!still) passTime(dt)
      world.rotation.y += ((mode === 'helix' ? 0 : reading.spin) - world.rotation.y) * ease
      moveCamera(ease, still)
      if (mode === 'helix') twist()
      world.updateMatrixWorld()
      moveBooks(dt)
      if (mode === 'galaxy') sky.joinConstellations()
    },
    write: (index: number) => writePage(items[index]!, books, style),
    show(shelf?: Shelf) {
      for (const item of items) lightBook(item, !shelf || item.shelf === shelf)
      sky.show(shelf)
    },
    dress(renderer: WebGLRenderer) {
      day = !document.documentElement.classList.contains('dark')
      const agent = `#${cssHex('--agent')}`
      furniture.dress(day, `#${cssHex('--ground')}`)
      dressLights(day, agent)
      sky.dress(day, agent)
      sky.reveal(reading.mode, day)
      reflections?.dispose()
      reflections = skyLight(renderer)
      scene.environment = reflections
      scene.environmentIntensity = 0.22
    },
    destroy() {
      furniture.destroy()
      reflections?.dispose()
    },
  }
}
