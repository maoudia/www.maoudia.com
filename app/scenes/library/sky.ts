// Stars, and one light per book: the sky and the helix sit in them.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  NormalBlending,
  Points,
  PointsMaterial,
  Sprite,
  SpriteMaterial,
  type Object3D,
  type Texture,
  type Vector3,
} from 'three'
import type { Item } from './books'
import { constellation, starPlace, type Arrangement } from './layouts'
import { face, fillWith, mix } from './paint'
import type { PageStyle } from './page'

const STARS = 800

const sparkPicture = () =>
  face(64, 64, (pen) =>
    fillWith(
      pen,
      pen.createRadialGradient(32, 32, 0, 32, 32, 32),
      [
        [0, '#fff'],
        [0.25, '#fff8'],
        [1, '#fff0'],
      ],
      [64, 64],
    ),
  )
function starPlaces() {
  const spots = new Float32Array(STARS * 3)
  for (let i = 0; i < STARS; i++) {
    const turn = i * 2.39996
    const y = 1 - (2 * (i + 0.5)) / STARS
    const r = Math.sqrt(1 - y * y)
    const far = 20 + ((i * 37) % 100) * 0.35
    spots.set([Math.cos(turn) * r * far, y * far, Math.sin(turn) * r * far], i * 3)
  }
  return spots
}
function createStars(spark: Texture) {
  const material = new PointsMaterial({
    map: spark,
    size: 0.42,
    color: '#cfe0ff',
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  return new Points(new BufferGeometry().setAttribute('position', new BufferAttribute(starPlaces(), 3)), material)
}
function createGlow(spark: Texture, { shelf }: Item) {
  const material = new SpriteMaterial({
    map: spark,
    color: new Color(mix(shelves[shelf].color, '#ffffff', 0.08)),
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  const glow = new Sprite(material)
  glow.scale.setScalar(6)
  return glow
}
/** The steps between the two strands of the helix. */
function createRungs() {
  const material = new LineBasicMaterial({ color: '#9fc4ff', transparent: true, opacity: 0.45 })
  const rungs = new LineSegments(new BufferGeometry(), material)
  rungs.frustumCulled = false
  return rungs
}
/** The books of one subject, the line that joins them, and its name. */
function createConstellation(key: Shelf, items: Item[], { lang, font }: PageStyle) {
  const line = new LineLoop(
    new BufferGeometry(),
    new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }),
  )
  line.frustumCulled = false
  const map = face(768, 128, (pen) => {
    pen.font = `700 74px ${font}`
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillStyle = '#ffffff'
    pen.fillText(shelves[key][lang], 384, 66)
  })
  const name = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false }))
  name.scale.set(7.2, 1.2, 1)
  return { key, own: items.filter((item) => item.shelf === key), line, name }
}

export function createSky(scene: Object3D, world: Object3D, items: Item[], style: PageStyle) {
  const spark = sparkPicture()
  const stars = createStars(spark)
  scene.add(stars)
  const glows = items.map((item) => createGlow(spark, item))
  const rungs = createRungs()
  const groups = [...new Set(items.map((item) => item.shelf))].map((key) => createConstellation(key, items, style))
  world.add(...glows, rungs, ...groups.flatMap(({ line, name }) => [line, name]))

  function dressGlows(day: boolean, agent: string) {
    const { material } = stars
    material.color.set(day ? agent : mix(agent, '#ffffff', 0.7))
    material.blending = day ? NormalBlending : AdditiveBlending
    material.needsUpdate = true
    for (const glow of glows) {
      glow.material.blending = material.blending
      glow.material.needsUpdate = true
    }
  }
  return {
    turn(by: number) {
      stars.rotation.y += by
    },
    /** Gives each book its place in the galaxy. */
    spread() {
      groups.forEach(({ own, name }, i) => {
        const place = constellation(i, groups.length, own.length)
        const { centre, radius } = place
        name.position.set(centre.x, centre.y + radius + 2.5, centre.z)
        own.forEach((item, k) => item.at.copy(starPlace(place, k, own.length)))
      })
    },
    follow(index: number, { x, y, z }: Vector3) {
      glows[index]!.position.set(x, y, z - 0.6)
    },
    joinConstellations() {
      for (const { line, own } of groups) line.geometry.setFromPoints(own.map((item) => item.mesh.position))
    },
    joinStrands() {
      const paired = items.slice(0, items.length - (items.length % 2))
      rungs.geometry.setFromPoints(paired.map((item) => item.mesh.position))
    },
    /** Shows what belongs to the arrangement. */
    reveal(mode: Arrangement, day: boolean) {
      for (const { line, name } of groups) line.visible = name.visible = mode === 'galaxy'
      for (const glow of glows) glow.visible = mode !== 'shelf'
      rungs.visible = mode === 'helix'
      stars.material.opacity = (mode === 'shelf' ? 0.25 : 0.85) * (day ? 0.55 : 1)
    },
    dress(day: boolean, agent: string) {
      dressGlows(day, agent)
      rungs.material.color.set(day ? agent : mix(agent, '#ffffff', 0.5))
      for (const { key, line, name } of groups) {
        const { color } = shelves[key]
        line.material.color.set(day ? color : mix(color, '#ffffff', 0.5))
        name.material.color.set(day ? mix(color, '#05070f', 0.35) : mix(color, '#ffffff', 0.72))
      }
    },
    /** Everything outside this subject goes dark. */
    show(shelf?: Shelf) {
      items.forEach((item, i) => {
        glows[i]!.material.opacity = !shelf || item.shelf === shelf ? 0.3 : 0.03
      })
      for (const { key, line, name } of groups) {
        const lit = !shelf || key === shelf
        line.material.opacity = lit ? 0.8 : 0.1
        name.material.opacity = lit ? 1 : 0.2
      }
    },
  }
}
