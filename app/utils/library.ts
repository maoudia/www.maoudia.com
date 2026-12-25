// One set of 3D books, three ways to arrange them. Covers are drawn here, so a new book needs no image.
import { BoxGeometry, CanvasTexture, Color, BufferGeometry, DirectionalLight, Group, HemisphereLight, LineBasicMaterial, LineLoop, Mesh, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3, type Texture } from 'three'

export type Arrangement = 'shelf' | 'galaxy' | 'tower'
const TALL = 3, DEEP = 2, FOV = 35

function face(width: number, height: number, color: string, paint: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height
  const pen = canvas.getContext('2d')!
  pen.fillStyle = color; pen.fillRect(0, 0, width, height)
  pen.fillStyle = 'rgb(255 255 255 / 0.55)'; pen.fillRect(0, height * 0.07, width, 4); pen.fillRect(0, height * 0.93, width, 4)
  pen.fillStyle = 'white'; pen.textBaseline = 'middle'; paint(pen)
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 8
  return texture
}

function lines(pen: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = []
  for (const word of text.split(' ')) {
    const longer = out.length ? `${out.at(-1)} ${word}` : word
    if (out.length && pen.measureText(longer).width <= width) out[out.length - 1] = longer
    else out.push(word)
  }
  return out
}

export function createLibrary(canvas: HTMLCanvasElement, books: Book[], lang: 'en' | 'fr', quiet: () => boolean, onPick: (index: number) => void) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const box = canvas.parentElement!
  const scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 0.1, 200), world = new Group()
  const sun = new DirectionalLight('white', 1.6), sky = new HemisphereLight('white', '#8a7a70', 1.1)
  scene.add(world, sun, sky)
  const font = getComputedStyle(document.body).fontFamily
  const paper = new MeshStandardMaterial({ color: '#f3ead7', roughness: 0.9 })
  const wood = new MeshStandardMaterial({ color: '#a9784f', roughness: 0.7 })

  const items = books.map((book, index) => {
    const wide = 0.42 + (book.title.length % 4) * 0.05, color = shelves[book.shelf].color
    const spine = face(128, 1024, color, (pen) => {
      pen.translate(64, 512); pen.rotate(Math.PI / 2); pen.textAlign = 'center'
      let size = 62
      do { pen.font = `600 ${size}px ${font}`; size -= 2 } while (pen.measureText(book.title).width > 840 && size > 24)
      pen.fillText(book.title, 0, 0)
    })
    const cover = face(512, 768, color, (pen) => {
      pen.font = `700 56px ${font}`
      lines(pen, book.title, 430).forEach((line, i) => pen.fillText(line, 42, 150 + i * 68))
      pen.font = `400 30px ${font}`
      lines(pen, book.author, 430).forEach((line, i) => pen.fillText(line, 42, 620 + i * 40))
    })
    const front = new MeshStandardMaterial({ map: cover, roughness: 0.5 }), edge = new MeshStandardMaterial({ map: spine, roughness: 0.5 }), back = new MeshStandardMaterial({ color, roughness: 0.5 })
    const mesh = new Mesh(new BoxGeometry(wide, TALL, DEEP), [front, back, paper, paper, edge, paper])
    mesh.userData.index = index; world.add(mesh)
    return { mesh, wide, shelf: book.shelf, tinted: [front, edge, back], color: new Color(color), at: new Vector3(), yaw: 0 }
  })
  const planks = [0, 1, 2, 3, 4].map(() => { const plank = new Mesh(new BoxGeometry(1, 0.22, DEEP + 0.5), wood); world.add(plank); return plank })

  // In the sky, a line joins the books of a subject, and its name stands above them.
  const skies = [...new Set(items.map((item) => item.shelf))].map((key) => {
    const own = items.filter((item) => item.shelf === key)
    const line = new LineLoop(new BufferGeometry(), new LineBasicMaterial({ color: shelves[key].color, transparent: true, opacity: 0.6 }))
    line.frustumCulled = false
    const tag = document.createElement('canvas'); tag.width = 768; tag.height = 128
    const pen = tag.getContext('2d')!; pen.font = `700 70px ${font}`; pen.textAlign = 'center'; pen.textBaseline = 'middle'
    const width = Math.min(740, pen.measureText(shelves[key][lang]).width + 70)
    pen.fillStyle = shelves[key].color; pen.beginPath(); pen.roundRect(384 - width / 2, 8, width, 112, 56); pen.fill()
    pen.fillStyle = 'white'; pen.fillText(shelves[key][lang], 384, 66)
    const map = new CanvasTexture(tag); map.colorSpace = SRGBColorSpace
    const name = new Sprite(new SpriteMaterial({ map })); name.scale.set(6, 1, 1)
    world.add(line, name)
    return { key, own, line, name }
  })

  let mode: Arrangement = 'shelf', picked = -1, spin = 0, size = new Vector2(14, 12)

  // Where each book goes. `size` is what the camera has to fit.
  function arrange() {
    planks.forEach((plank) => { plank.visible = false })
    if (mode === 'shelf') {
      // As many rows as keep the case close to the shape of the screen.
      const total = items.reduce((sum, item) => sum + item.wide + 0.05, 0)
      const rows = Math.max(1, Math.min(planks.length, Math.round(Math.sqrt(total / (3.6 * camera.aspect)))))
      const limit = total / rows + 0.3
      const filled: (typeof items)[] = [[]]
      let used = 0
      for (const item of items) {
        if (used + item.wide > limit && filled.length < rows) { filled.push([]); used = 0 }
        filled.at(-1)!.push(item); used += item.wide + 0.05
      }
      const widest = Math.max(...filled.map((row) => row.reduce((sum, item) => sum + item.wide + 0.05, 0)))
      filled.forEach((row, r) => {
        const y = ((filled.length - 1) / 2 - r) * 3.6
        let x = -row.reduce((sum, item) => sum + item.wide + 0.05, 0) / 2
        for (const item of row) { item.at.set(x + item.wide / 2, y, 0); item.yaw = 0; x += item.wide + 0.05 }
        const plank = planks[r]!; plank.visible = true; plank.scale.x = widest + 0.6; plank.position.set(0, y - TALL / 2 - 0.12, 0)
      })
      size.set(widest + 1.4, filled.length * 3.6 + 1.6)
    } else if (mode === 'galaxy') {
      // One constellation per subject, around a centre.
      const keys = [...new Set(items.map((item) => item.shelf))]
      keys.forEach((key, k) => {
        const around = k / keys.length * Math.PI * 2, group = items.filter((item) => item.shelf === key)
        const centre = new Vector3(Math.sin(around) * 12, Math.cos(around * 2) * 2.2, Math.cos(around) * 12)
        const radius = group.length > 1 ? 1.2 + group.length * 0.3 : 0
        skies[k]!.name.position.set(centre.x, centre.y + radius + 2.4, centre.z)
        group.forEach((item, i) => {
          const turn = i / group.length * Math.PI * 2
          item.at.set(centre.x + Math.cos(turn) * radius, centre.y + Math.sin(turn) * radius, centre.z)
        })
      })
      size.set(31, 23)
    } else {
      // A spiral staircase of books, covers facing out.
      items.forEach((item, i) => {
        const around = i / 8.4 * Math.PI * 2
        item.at.set(Math.sin(around) * 5.4, (i - (items.length - 1) / 2) * 0.4, Math.cos(around) * 5.4)
        item.yaw = around - Math.PI / 2
      })
      size.set(14, items.length * 0.4 + TALL + 2.2)
    }
  }

  const starry = () => { for (const one of skies) one.line.visible = one.name.visible = mode === 'galaxy' }
  const distance = () => Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan(FOV * Math.PI / 360)) + (mode === 'shelf' ? 1 : mode === 'galaxy' ? 6 : 5.4)

  let frame = 0, visible = false, before = 0
  function tick(now: number) {
    const still = quiet(), dt = Math.min(0.05, (now - before) / 1000 || 0.016); before = now
    const ease = still ? 1 : 1 - Math.exp(-dt * 5)
    if (!still && picked < 0 && mode !== 'shelf' && !held) spin += dt * 0.08
    world.rotation.y += (spin - world.rotation.y) * ease
    camera.position.z += (distance() - camera.position.z) * ease
    world.updateMatrixWorld()
    // The chosen book flies to the camera and shows its cover.
    const front = world.worldToLocal(new Vector3(0, 0, camera.position.z - TALL / (0.62 * 2 * Math.tan(FOV * Math.PI / 360))))
    for (const [i, item] of items.entries()) {
      const chosen = i === picked
      const yaw = chosen || mode === 'galaxy' ? -Math.PI / 2 - world.rotation.y + (chosen ? 0.18 : 0) : item.yaw
      item.mesh.position.lerp(chosen ? front : item.at, ease)
      const turn = Math.atan2(Math.sin(yaw - item.mesh.rotation.y), Math.cos(yaw - item.mesh.rotation.y))
      item.mesh.rotation.y += turn * ease
    }
    if (mode === 'galaxy') for (const one of skies) one.line.geometry.setFromPoints(one.own.map((item) => item.mesh.position))
    renderer!.render(scene, camera)
    frame = visible && !document.hidden && !still ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }

  let light: Texture | undefined
  function dress() { light?.dispose(); light = skyLight(renderer!); scene.environment = light; scene.environmentIntensity = 0.35; sun.position.copy(sunDirection().multiplyScalar(10)); wake() }
  function layout() {
    renderer!.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer!.setSize(box.clientWidth, box.clientHeight, false)
    camera.aspect = box.clientWidth / box.clientHeight; camera.updateProjectionMatrix(); arrange(); starry(); wake()
  }

  // Drag to turn, click to pick.
  let held: { x: number, spin: number, moved: number } | undefined
  const down = (event: PointerEvent) => { held = { x: event.clientX, spin, moved: 0 }; canvas.setPointerCapture(event.pointerId) }
  const move = (event: PointerEvent) => {
    if (!held) return
    const by = event.clientX - held.x; held.moved = Math.max(held.moved, Math.abs(by))
    spin = held.spin + by * 0.008
    if (mode === 'shelf') spin = Math.max(-0.6, Math.min(0.6, spin))
    wake()
  }
  const up = (event: PointerEvent) => {
    const tap = held && held.moved < 6; held = undefined
    if (!tap) return
    const at = canvas.getBoundingClientRect(), ray = new Raycaster()
    ray.setFromCamera(new Vector2((event.clientX - at.x) / at.width * 2 - 1, 1 - (event.clientY - at.y) / at.height * 2), camera)
    const hit = ray.intersectObjects(items.map((item) => item.mesh))[0]
    onPick(hit ? hit.object.userData.index : -1)
  }
  const cancel = () => { held = undefined }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', cancel)
  document.addEventListener('visibilitychange', wake)
  const sized = new ResizeObserver(layout); sized.observe(box)
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) wake() }); seen.observe(box)
  camera.position.z = 60
  dress()

  return {
    dress,
    arrange(next: Arrangement) { mode = next; spin = 0; world.rotation.y = Math.atan2(Math.sin(world.rotation.y), Math.cos(world.rotation.y)); arrange(); starry(); wake() },
    pick(index: number) { picked = index; if (index >= 0 && mode === 'shelf') spin = 0; wake() },
    /** Everything outside this subject goes dark. */
    show(shelf?: Shelf) {
      for (const item of items) {
        const lit = !shelf || item.shelf === shelf
        item.tinted[0]!.color.setScalar(lit ? 1 : 0.2); item.tinted[1]!.color.setScalar(lit ? 1 : 0.2); item.tinted[2]!.color.copy(item.color).multiplyScalar(lit ? 1 : 0.2)
      }
      for (const one of skies) { const lit = !shelf || one.key === shelf; one.line.material.opacity = lit ? 0.6 : 0.1; one.name.material.opacity = lit ? 1 : 0.2 }
      wake()
    },
    destroy() {
      cancelAnimationFrame(frame); sized.disconnect(); seen.disconnect(); document.removeEventListener('visibilitychange', wake)
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', cancel)
      for (const one of skies) { one.line.geometry.dispose(); one.line.material.dispose(); one.name.material.map?.dispose(); one.name.material.dispose() }
      scene.traverse((item) => { if (item instanceof Mesh) { item.geometry.dispose(); for (const material of [item.material].flat() as MeshStandardMaterial[]) { material.map?.dispose(); material.dispose() } } })
      light?.dispose(); renderer.dispose()
    },
  }
}
