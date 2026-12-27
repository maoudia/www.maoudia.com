// One set of 3D books, three ways to arrange them. The covers are the real ones: they are on the left page too once the book is open, and give the spine its color. A book without an image gets a plain cover with its title.
import type { Object3D } from 'three'
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  NormalBlending,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Shape,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Texture,
  type Material,
} from 'three'

export type Arrangement = 'shelf' | 'galaxy' | 'helix'
const TALL = 3
const DEEP = 2
const FOV = 35
const CURVE = 24
const ROW = 3.45
const STEP = 2.32
type Pen = CanvasRenderingContext2D

function face(width: number, height: number, paint: (pen: Pen) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
function lines(pen: Pen, text: string, width: number) {
  const out: string[] = []
  for (const word of text.split(' ')) {
    const longer = out.length ? `${out.at(-1)} ${word}` : word
    if (out.length && pen.measureText(longer).width <= width) out[out.length - 1] = longer
    else out.push(word)
  }
  return out
}
const mix = (color: string, other: string, share: number) =>
  `#${new Color(color).lerp(new Color(other), share).getHexString()}`
function cloth(pen: Pen, width: number, height: number, color: string) {
  const fill = pen.createLinearGradient(0, 0, width, height)
  fill.addColorStop(0, mix(color, '#ffffff', 0.16))
  fill.addColorStop(0.55, color)
  fill.addColorStop(1, mix(color, '#05070f', 0.5))
  pen.fillStyle = fill
  pen.fillRect(0, 0, width, height)
}

/** The real cover, and the color of its edge for the spine. */
async function load(book: Book) {
  const image = new Image()
  image.src = coverOf(book)
  try {
    await image.decode()
  } catch {
    return
  }
  const probe = document.createElement('canvas')
  probe.width = probe.height = 1
  const pen = probe.getContext('2d', { willReadFrequently: true })!
  pen.drawImage(image, 0, image.height * 0.1, image.width * 0.06, image.height * 0.8, 0, 0, 1, 1)
  const [r, g, b] = pen.getImageData(0, 0, 1, 1).data
  return { image, edge: `rgb(${r} ${g} ${b})` }
}

export async function createLibrary(
  canvas: HTMLCanvasElement,
  books: Book[],
  lang: 'en' | 'fr',
  quiet: () => boolean,
  onPick: (index: number) => void,
) {
  const covers = await Promise.all(books.map(load))
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const box = canvas.parentElement!
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200)
  const world = new Group()
  const lamp = new DirectionalLight('#fff0dd', 2.3)
  const rim = new DirectionalLight('#6ea8ff', 1.1)
  const sky = new HemisphereLight('#b9ccff', '#3a2415', 0.85)
  lamp.position.set(3, 7, 12)
  rim.position.set(-9, 2, 4)
  scene.add(world, lamp, rim, sky)
  const font = getComputedStyle(document.body).fontFamily
  const paper = new MeshStandardMaterial({ color: '#efe4cc', roughness: 0.95 })
  const wood = new MeshStandardMaterial({ color: '#4a2f1f', roughness: 0.55 })
  const block = new BoxGeometry(1, 1, DEEP - 0.1)
  const plate = new BoxGeometry(0.045, 1, DEEP).translate(0, 0, -DEEP / 2)
  const back = new BoxGeometry(1, 1, 0.05)

  const keys = [...new Set(books.map((one) => one.shelf))]
  const items = books.map((book, index) => {
    const wide = 0.42 + (book.title.length % 4) * 0.06
    const real = covers[index]
    const tall = real ? Math.min(TALL, (DEEP * real.image.height) / real.image.width) : 2.6
    const color = real?.edge ?? shelves[book.shelf].color
    const front = real
      ? new Texture(real.image)
      : face(512, 666, (pen) => {
          cloth(pen, 512, 666, color)
          pen.fillStyle = 'white'
          pen.textBaseline = 'middle'
          pen.font = `760 54px ${font}`
          lines(pen, book.title, 420).forEach((line, i) => pen.fillText(line, 46, 88 + i * 62))
        })
    front.colorSpace = SRGBColorSpace
    front.anisotropy = 8
    front.needsUpdate = true
    const cover = new MeshStandardMaterial({ map: front, roughness: 0.42 })
    const side = new MeshStandardMaterial({ color, roughness: 0.6 })
    const mesh = new Group()
    const hinge = new Group()
    const page = paper.clone()
    const leaves = new Mesh(block, [page, paper, paper, paper, paper, paper])
    leaves.scale.set(wide - 0.09, tall - 0.12, 1)
    leaves.position.z = 0.02
    const lid = new Mesh(plate, [cover, cover, side, side, side, side])
    lid.scale.y = tall
    const under = new Mesh(plate, side)
    under.scale.y = tall
    under.position.set(-wide / 2, 0, DEEP / 2)
    const bone = new Mesh(back, side)
    bone.scale.set(wide + 0.045, tall, 1)
    bone.position.z = DEEP / 2
    hinge.position.set(wide / 2, 0, DEEP / 2)
    hinge.add(lid)
    mesh.add(leaves, under, bone, hinge)
    mesh.userData.index = index
    world.add(mesh)
    // They fly in from everywhere.
    mesh.position.set(Math.cos(index * 2.4) * 26, Math.sin(index * 1.7) * 18, 8 + (index % 5) * 6)
    mesh.rotation.set(index, index * 2, 0)
    return {
      mesh,
      hinge,
      page,
      wide,
      tall,
      book,
      shelf: book.shelf,
      tinted: [cover, side],
      color: new Color(color),
      at: new Vector3(),
      yaw: 0,
    }
  })

  /** The first page, written only when the book opens for the first time. */
  function write(item: (typeof items)[number]) {
    if (item.page.map) return
    const { book } = item
    const own = books.filter((one) => one.shelf === book.shelf && one !== book)
    item.page.map = face(512, 768, (pen) => {
      pen.fillStyle = '#fbf4e4'
      pen.fillRect(0, 0, 512, 768)
      const fold = pen.createLinearGradient(0, 0, 90, 0)
      fold.addColorStop(0, '#6b4a2a66')
      fold.addColorStop(1, '#6b4a2a00')
      pen.fillStyle = fold
      pen.fillRect(0, 0, 90, 768)
      pen.textBaseline = 'middle'
      pen.fillStyle = shelves[book.shelf].color
      pen.font = `650 23px ${font}`
      pen.fillText(shelves[book.shelf][lang], 60, 78)
      pen.fillStyle = '#1b1510'
      pen.font = `720 40px ${font}`
      let y = 142
      for (const line of lines(pen, book.title, 390)) {
        pen.fillText(line, 60, y)
        y += 48
      }
      pen.font = `500 24px ${font}`
      pen.fillStyle = '#5c4a38'
      for (const line of lines(pen, book.author, 390)) {
        pen.fillText(line, 60, y)
        y += 32
      }
      y += 40
      pen.fillStyle = '#1b1510'
      if (book.note)
        for (const line of lines(pen, book.note[lang], 390)) {
          pen.fillText(line, 60, y)
          y += 34
        }
      else if (own.length) {
        pen.font = `650 22px ${font}`
        pen.fillText(lang === 'fr' ? 'Sur la même étagère' : 'On the same shelf', 60, y)
        y += 38
        pen.font = `450 22px ${font}`
        for (const one of own) {
          const rows = lines(pen, one.title, 390)
          if (y + rows.length * 28 > 700) break
          for (const line of rows) {
            pen.fillText(line, 60, y)
            y += 28
          }
          y += 8
        }
      }
    })
    item.page.color.set('white')
    item.page.needsUpdate = true
  }

  // The case: curved around the reader, a warm light under each plank.
  let furniture = new Group()
  world.add(furniture)
  const halo = face(16, 256, (pen) => {
    const fill = pen.createLinearGradient(0, 0, 0, 256)
    fill.addColorStop(0, '#ffb35c')
    fill.addColorStop(0.28, '#9a5424')
    fill.addColorStop(1, '#1d110b')
    pen.fillStyle = fill
    pen.fillRect(0, 0, 16, 256)
  })
  const morning = face(16, 256, (pen) => {
    const fill = pen.createLinearGradient(0, 0, 0, 256)
    fill.addColorStop(0, '#fff6e4')
    fill.addColorStop(1, '#d8bd99')
    pen.fillStyle = fill
    pen.fillRect(0, 0, 16, 256)
  })
  const wall = new MeshBasicMaterial({ map: halo, side: DoubleSide })
  const strip = new MeshBasicMaterial({ color: '#ffd59a' })
  const free = (group: Object3D) =>
    group.traverse((one) => {
      if (one instanceof Mesh) one.geometry.dispose()
    })
  const board = (half: number, inner: number, outer: number, high: number) => {
    const shape = new Shape()
    shape.absarc(0, 0, outer, Math.PI / 2 - half, Math.PI / 2 + half, false)
    shape.absarc(0, 0, inner, Math.PI / 2 + half, Math.PI / 2 - half, true)
    return new ExtrudeGeometry(shape, { depth: high, bevelEnabled: false, curveSegments: 40 })
      .rotateX(-Math.PI / 2)
      .translate(0, 0, CURVE)
  }
  function build(rows: number, widest: number) {
    world.remove(furniture)
    free(furniture)
    furniture = new Group()
    world.add(furniture)
    const half = (widest / 2 + 0.35) / CURVE
    for (let r = 0; r <= rows; r++) {
      const y = (rows / 2 - r) * ROW
      const plank = new Mesh(board(half + 0.012, CURVE - DEEP / 2 - 0.25, CURVE + DEEP / 2 + 0.2, 0.2), wood)
      plank.position.y = y - 0.2
      furniture.add(plank)
      if (r === rows) continue
      const light = new Mesh(board(half, CURVE - DEEP / 2 - 0.2, CURVE - DEEP / 2 - 0.12, 0.05), strip)
      light.position.y = y - 0.26
      furniture.add(light)
      const panel = new Mesh(
        new CylinderGeometry(
          CURVE + DEEP / 2 + 0.12,
          CURVE + DEEP / 2 + 0.12,
          ROW - 0.2,
          40,
          1,
          true,
          Math.PI - half,
          half * 2,
        ),
        wall,
      )
      panel.position.set(0, y - ROW / 2 - 0.1, CURVE)
      furniture.add(panel)
    }
    for (const sign of [-1, 1]) {
      const post = new Mesh(new BoxGeometry(0.22, rows * ROW + 0.2, DEEP + 0.45), wood)
      const a = sign * (half + 0.006)
      post.position.set(Math.sin(a) * CURVE, -0.1, CURVE - Math.cos(a) * CURVE)
      post.rotation.y = -a
      furniture.add(post)
    }
  }

  // Stars, and one light per book: the sky and the helix sit in them.
  const spark = face(64, 64, (pen) => {
    const fill = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
    fill.addColorStop(0, '#fff')
    fill.addColorStop(0.25, '#fff8')
    fill.addColorStop(1, '#fff0')
    pen.fillStyle = fill
    pen.fillRect(0, 0, 64, 64)
  })
  const dust = new BufferGeometry()
  const spots = new Float32Array(2400)
  for (let i = 0; i < 800; i++) {
    const a = i * 2.39996
    const y = 1 - (2 * (i + 0.5)) / 800
    const r = Math.sqrt(1 - y * y)
    const far = 20 + ((i * 37) % 100) * 0.35
    spots.set([Math.cos(a) * r * far, y * far, Math.sin(a) * r * far], i * 3)
  }
  dust.setAttribute('position', new BufferAttribute(spots, 3))
  const stars = new Points(
    dust,
    new PointsMaterial({
      map: spark,
      size: 0.42,
      color: '#cfe0ff',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  )
  scene.add(stars)
  const glows = items.map((item) => {
    const one = new Sprite(
      new SpriteMaterial({
        map: spark,
        color: new Color(mix(shelves[item.shelf].color, '#ffffff', 0.08)),
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    one.scale.setScalar(6)
    world.add(one)
    return one
  })
  const rungs = new LineSegments(
    new BufferGeometry(),
    new LineBasicMaterial({ color: '#9fc4ff', transparent: true, opacity: 0.45 }),
  )
  rungs.frustumCulled = false
  world.add(rungs)
  const skies = keys.map((key) => {
    const own = items.filter((item) => item.shelf === key)
    const color = '#ffffff'
    const line = new LineLoop(new BufferGeometry(), new LineBasicMaterial({ color, transparent: true, opacity: 0.8 }))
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
    world.add(line, name)
    return { key, own, line, name, centre: new Vector3() }
  })

  let mode: Arrangement = 'shelf'
  let picked = -1
  let over = -1
  let spin = 0
  let lookX = 0
  let lookY = 0
  const size = new Vector2(14, 12)
  const offset = (item: (typeof items)[number], i: number) =>
    item.at.clone().add(new Vector3(0, mode === 'galaxy' ? Math.sin(clock * 0.8 + i) * 0.16 : 0, i === over ? 0.75 : 0))
  let clock = 0
  let day = false
  let near = 1

  // Where each book goes. `size` is what the camera has to fit.
  function arrange() {
    furniture.visible = mode === 'shelf'
    if (mode === 'shelf') {
      const rows = Math.max(1, Math.round(Math.sqrt((items.length * STEP) / (ROW * camera.aspect))))
      const each = Math.ceil(items.length / rows)
      const filled = Array.from({ length: rows }, (_, r) => items.slice(r * each, (r + 1) * each))
      const widest = each * STEP
      build(rows, widest)
      filled.forEach((row, r) =>
        row.forEach((item, i) => {
          const a = ((i - (row.length - 1) / 2) * STEP) / CURVE
          item.at.set(Math.sin(a) * CURVE, (rows / 2 - r - 1) * ROW + item.tall / 2, CURVE - Math.cos(a) * CURVE)
          item.yaw = -Math.PI / 2 - a
        }),
      )
      size.set(widest + 3.6, rows * ROW + 1.4)
    } else if (mode === 'galaxy') {
      skies.forEach((one, k) => {
        const around = (k / skies.length) * Math.PI * 2
        const radius = one.own.length > 1 ? 1.3 + one.own.length * 0.33 : 0
        one.centre.set(Math.sin(around) * 14, -Math.cos(around) * 5.2, Math.cos(around) * 11)
        one.name.position.set(one.centre.x, one.centre.y + radius + 2.5, one.centre.z)
        one.own.forEach((item, i) => {
          const turn = (i / one.own.length) * Math.PI * 2 + 0.5
          item.at.set(one.centre.x + Math.cos(turn) * radius, one.centre.y + Math.sin(turn) * radius, one.centre.z)
        })
      })
      size.set(33, 22)
    } else
      size.set(camera.aspect > 1 ? items.length * 0.98 + 2 : 11, camera.aspect > 1 ? 11.5 : items.length * 0.98 + 2)
  }
  /** Two strands, as in DNA. The helix turns by itself: each frame has new places. */
  function twist() {
    const flat = camera.aspect > 1
    items.forEach((item, i) => {
      const pair = i >> 1
      const turn = pair * 0.62 + (i % 2) * Math.PI + spin * 2.2
      const along = (pair - (items.length / 2 - 1) / 2) * 1.96
      const across = Math.sin(turn) * 3.5
      const near = Math.cos(turn) * 3
      item.at.set(flat ? along : across, flat ? across : -along, near)
      item.yaw = -Math.PI / 2 + Math.sin(turn) * 0.4
    })
    const ends: Vector3[] = []
    for (let i = 0; i + 1 < items.length; i += 2) ends.push(items[i]!.mesh.position, items[i + 1]!.mesh.position)
    rungs.geometry.setFromPoints(ends)
  }
  const dressed = () => {
    for (const one of skies) one.line.visible = one.name.visible = mode === 'galaxy'
    for (const one of glows) one.visible = mode !== 'shelf'
    rungs.visible = mode === 'helix'
    ;(stars.material as PointsMaterial).opacity = (mode === 'shelf' ? 0.25 : 0.85) * (day ? 0.55 : 1)
  }
  const distance = () =>
    Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan((FOV * Math.PI) / 360)) +
    (mode === 'shelf' ? 0.6 : mode === 'galaxy' ? 9 : 2.5)

  let frame = 0
  let visible = false
  let before = 0
  const front = new Vector3()
  const way = new Vector3()
  const aim = new Vector3()
  function tick(now: number) {
    const still = quiet()
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016)
    before = now
    const ease = still ? 1 : 1 - Math.exp(-dt * 5)
    if (!still) {
      clock += dt
      stars.rotation.y += dt * 0.008
      if (picked < 0 && mode !== 'shelf' && !held) spin += dt * 0.08
    }
    world.rotation.y += ((mode === 'helix' ? 0 : spin) - world.rotation.y) * ease
    // Closer, the camera goes where the pointer is.
    const reach = 1 - 1 / near
    const x = ((lookX * size.x) / 2) * reach
    const y = ((-lookY * size.y) / 2) * reach
    camera.position.lerp(
      way.set((still ? 0 : lookX * 1.6) + x, (still ? 0 : -lookY * 1.1) + y, distance() / near),
      ease,
    )
    aim.lerp(way.set(x, y, 0), ease)
    camera.lookAt(aim)
    if (mode === 'helix') twist()
    world.updateMatrixWorld()
    // The chosen book flies to the reader and opens. Its spine stays near the middle, so that both sides fit.
    const tight = Math.max(0.5, 0.86 * Math.min(1, camera.aspect * 0.62) ** 0.4)
    front.set(DEEP / 2 - 0.2, 0.38, -TALL / (0.66 * tight * 2 * Math.tan((FOV * Math.PI) / 360)))
    camera.updateMatrixWorld()
    world.worldToLocal(camera.localToWorld(front))
    for (const [i, item] of items.entries()) {
      const chosen = i === picked
      const own = still ? 1 : 1 - Math.exp(-dt * (chosen ? 5 : 2.6 + ((i * 13) % 10) * 0.28))
      const yaw = chosen || mode === 'galaxy' ? -Math.PI / 2 - world.rotation.y + (chosen ? 0.1 : 0) : item.yaw
      const turn = Math.atan2(Math.sin(yaw - item.mesh.rotation.y), Math.cos(yaw - item.mesh.rotation.y))
      item.mesh.position.lerp(chosen ? front : offset(item, i), own)
      item.mesh.rotation.x += -item.mesh.rotation.x * own
      item.mesh.rotation.y += turn * own
      item.hinge.rotation.y +=
        ((chosen ? -2.75 : 0) - item.hinge.rotation.y) * (still ? 1 : 1 - Math.exp(-dt * (chosen ? 2.4 : 7)))
      const glow = glows[i]!
      glow.position.copy(item.mesh.position)
      glow.position.z -= 0.6
    }
    if (mode === 'galaxy')
      for (const one of skies) one.line.geometry.setFromPoints(one.own.map((item) => item.mesh.position))
    renderer!.render(scene, camera)
    frame = visible && !document.hidden && !still ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  let light: Texture | undefined
  function dress() {
    day = !document.documentElement.classList.contains('dark')
    const ground = `#${cssHex('--ground')}`
    const agent = `#${cssHex('--agent')}`
    const dots = stars.material as PointsMaterial
    wood.color.set(mix(day ? '#b98a5c' : '#4a2f1f', ground, 0.25))
    wall.map = day ? morning : halo
    wall.needsUpdate = true
    strip.color.set(day ? '#fff0cf' : '#ffd59a')
    lamp.intensity = day ? 2.6 : 2.3
    sky.intensity = day ? 1.7 : 0.85
    rim.color.set(mix(agent, '#ffffff', 0.35))
    dots.color.set(day ? agent : mix(agent, '#ffffff', 0.7))
    dots.blending = day ? NormalBlending : AdditiveBlending
    dots.needsUpdate = true
    rungs.material.color.set(day ? agent : mix(agent, '#ffffff', 0.5))
    for (const one of glows) {
      one.material.blending = dots.blending
      one.material.needsUpdate = true
    }
    for (const one of skies) {
      const own = shelves[one.key].color
      one.line.material.color.set(day ? own : mix(own, '#ffffff', 0.5))
      one.name.material.color.set(day ? mix(own, '#05070f', 0.35) : mix(own, '#ffffff', 0.72))
    }
    dressed()
    light?.dispose()
    light = skyLight(renderer!)
    scene.environment = light
    scene.environmentIntensity = 0.22
    wake()
  }
  function layout() {
    if (!box.clientWidth) return // Hidden by the accordion.
    renderer!.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer!.setSize(box.clientWidth, box.clientHeight, false)
    camera.aspect = box.clientWidth / box.clientHeight
    camera.updateProjectionMatrix()
    arrange()
    dressed()
    wake()
  }

  // Drag to turn, click to pick. A book under the mouse comes forward.
  let held: { x: number; spin: number; moved: number } | undefined
  function hit(event: PointerEvent) {
    const at = canvas.getBoundingClientRect()
    const ray = new Raycaster()
    ray.setFromCamera(
      new Vector2(((event.clientX - at.x) / at.width) * 2 - 1, 1 - ((event.clientY - at.y) / at.height) * 2),
      camera,
    )
    let one: Object3D | null = ray.intersectObjects(items.map((item) => item.mesh))[0]?.object ?? null
    while (one && one.userData.index === undefined) one = one.parent
    return (one?.userData.index as number | undefined) ?? -1
  }
  const down = (event: PointerEvent) => {
    held = { x: event.clientX, spin, moved: 0 }
    canvas.setPointerCapture(event.pointerId)
  }
  const move = (event: PointerEvent) => {
    const at = canvas.getBoundingClientRect()
    lookX = ((event.clientX - at.x) / at.width) * 2 - 1
    lookY = ((event.clientY - at.y) / at.height) * 2 - 1
    if (!held) {
      if (event.pointerType === 'mouse' && picked < 0) {
        over = hit(event)
        canvas.style.cursor = over < 0 ? '' : 'pointer'
      }
      return
    }
    const by = event.clientX - held.x
    held.moved = Math.max(held.moved, Math.abs(by))
    spin = held.spin + by * 0.008
    if (mode === 'shelf') spin = Math.max(-0.5, Math.min(0.5, spin))
    wake()
  }
  const up = (event: PointerEvent) => {
    const tap = held && held.moved < 6
    held = undefined
    if (tap) {
      const found = hit(event)
      onPick(found === picked ? -1 : found)
    }
  }
  const cancel = () => {
    held = undefined
  }
  const leave = () => {
    over = -1
    lookX = lookY = 0
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', cancel)
  canvas.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', wake)
  const sized = new ResizeObserver(layout)
  sized.observe(box)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (visible) wake()
  })
  seen.observe(box)
  camera.position.z = 44
  dress()

  return {
    dress,
    zoom(value: number) {
      near = value
      wake()
    },
    arrange(next: Arrangement) {
      mode = next
      spin = 0
      over = -1
      world.rotation.y = Math.atan2(Math.sin(world.rotation.y), Math.cos(world.rotation.y))
      arrange()
      dressed()
      wake()
    },
    pick(index: number) {
      picked = index
      over = -1
      if (index >= 0) {
        write(items[index]!)
        if (mode === 'shelf') spin = 0
      }
      wake()
    },
    /** Everything outside this subject goes dark. */
    show(shelf?: Shelf) {
      items.forEach((item, i) => {
        const lit = !shelf || item.shelf === shelf
        item.tinted[0]!.color.setScalar(lit ? 1 : 0.14)
        item.tinted[1]!.color.copy(item.color).multiplyScalar(lit ? 1 : 0.14)
        glows[i]!.material.opacity = lit ? 0.3 : 0.03
      })
      for (const one of skies) {
        const lit = !shelf || one.key === shelf
        one.line.material.opacity = lit ? 0.8 : 0.1
        one.name.material.opacity = lit ? 1 : 0.2
      }
      wake()
    },
    destroy() {
      cancelAnimationFrame(frame)
      sized.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', wake)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', cancel)
      canvas.removeEventListener('pointerleave', leave)
      scene.traverse((one) => {
        const { geometry, material } = one as Mesh
        geometry?.dispose()
        for (const each of [material ?? []].flat() as (Material & { map?: Texture | null })[]) {
          each.map?.dispose()
          each.dispose()
        }
      })
      halo.dispose()
      morning.dispose()
      light?.dispose()
      renderer.dispose()
    },
  }
}
