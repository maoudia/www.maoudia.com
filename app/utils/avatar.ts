// Moncef in 3D, after the drawn avatar of the site: a stylised character, not a portrait.
import { BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, SphereGeometry, SplineCurve, TorusGeometry, TubeGeometry, Vector2, Vector3, type Material } from 'three'

const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t) }
const WIDE = 0.86, TALL = 1.06, DEEP = 0.9
/** A point of the head, `lift` above the skin. */
const skinAt = (d: Vector3, lift = 0) => new Vector3(d.x * (WIDE - 0.05 * smooth(-0.2, -1, d.y)) * (1 + lift), d.y * TALL * (1 + lift), d.z * DEEP * (1 + lift))
/** The same, found from where it is on the face. */
const onFace = (x: number, y: number, lift: number) => { const dx = x / WIDE, dy = y / TALL; return new Vector3(x, y, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) * DEEP + lift) }

/** A layer over the head: visible where `cover` is 1, hidden under the skin where it is 0. */
function layer(cover: (d: Vector3, turn: number) => number, thick: (d: Vector3) => number) {
  const shape = new SphereGeometry(1, 260, 190), spots = shape.getAttribute('position'), d = new Vector3()
  for (let i = 0; i < spots.count; i++) {
    d.fromBufferAttribute(spots, i).normalize()
    const p = skinAt(d, -0.05 + (0.05 + thick(d)) * cover(d, Math.abs(Math.atan2(d.x, d.z))))
    spots.setXYZ(i, p.x, p.y, p.z)
  }
  shape.computeVertexNormals()
  return shape
}
/** A patch that follows the face between two curves. */
function patch(wide: number, top: (u: number) => number, low: (u: number) => number, lift: number) {
  const n = 24, m = 8, spots: number[] = [], faces: number[] = []
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, p = onFace(u * wide, top(u) + (low(u) - top(u)) * j / m, lift); spots.push(p.x, p.y, p.z) }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; faces.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) }
  const shape = new BufferGeometry(); shape.setAttribute('position', new Float32BufferAttribute(spots, 3)); shape.setIndex(faces); shape.computeVertexNormals()
  return shape
}

export function createAvatar() {
  const clay = (color: string, roughness = 0.55, more = {}) => new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.45, ...more })
  const skin = clay('#ff9940'), shade = clay('#ef8430'), hair = clay('#2a1815', 0.8, { clearcoat: 0, envMapIntensity: 0.2 }), beard = clay('#a55728', 0.75), dark = clay('#232c33', 0.3), shirt = clay('#273036', 0.8), eye = clay('#5b3410', 0.2)
  const blue = clay('#2f7cf6', 0.25), orange = clay('#ff5a00', 0.25), white = clay('#ffffff', 0.4), inside = clay('#4a1f12', 0.8), tongue = clay('#ff5470', 0.5)
  const body = new Group(), head = new Group(), eyes: Mesh[] = [], brows: Mesh[] = []
  const add = (to: Group, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => { const mesh = new Mesh(shape, material); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh }

  add(head, layer(() => 1, () => 0), skin)
  add(head, layer((d, turn) => {
    const line = turn < 0.62 ? 0.6 - 0.05 * turn : 0.57 - 0.6 * smooth(0.62, 1.15, turn) - 0.45 * smooth(1.6, 2.2, turn)
    return smooth(line - 0.07, line + 0.07, d.y)
  }, (d) => 0.07 + 0.09 * smooth(0.5, 1, d.y) + 0.05 * smooth(-0.3, 0.7, d.x) * smooth(0.5, 0.9, d.y)), hair)
  add(head, layer((d, turn) => {
    // Sideburns down to a full beard, with a moustache in front.
    const line = turn < 0.42 ? -0.2 - 0.06 * smooth(0.25, 0.42, turn) : -0.26 - 0.16 * smooth(0.42, 0.62, turn) + 0.52 * smooth(0.75, 1.2, turn)
    return smooth(line + 0.06, line - 0.06, d.y) * smooth(1.68, 1.45, turn)
  }, (d) => 0.055 + 0.035 * smooth(-0.5, -0.95, d.y)), beard)
  for (const [x, y, z, size, lean] of [[-0.02, 1.13, 0.36, 0.2, -1.1], [0.2, 1.13, 0.32, 0.21, -0.8], [0.38, 1.07, 0.24, 0.21, -0.68], [0.52, 0.96, 0.12, 0.18, -0.65], [0.61, 0.85, -0.02, 0.15, -0.7]] as const) { const lock = add(head, new SphereGeometry(size, 24, 20), hair, x, y, z); lock.scale.set(0.62, 1.35, 0.8); lock.rotation.set(0.3, 0, lean) }

  for (const side of [-1, 1]) {
    const ear = add(head, new SphereGeometry(0.2, 32, 24), skin, side * 0.88, -0.02, -0.02); ear.scale.set(0.55, 1.05, 0.8)
    const look = add(head, new SphereGeometry(0.1, 32, 24), eye); look.position.copy(onFace(side * 0.31, 0.06, 0.005)); look.scale.set(1, 1.08, 0.5); eyes.push(look)
    const glint = new Mesh(new SphereGeometry(0.027, 12, 8), white); glint.position.set(0.035, 0.04, 0.085); look.add(glint)
    const brow = add(head, new CapsuleGeometry(0.034, 0.24, 6, 16), hair); brow.position.copy(onFace(side * 0.33, 0.43, 0.02)); brow.rotation.set(0, side * 0.3, Math.PI / 2 - side * 0.12); brows.push(brow)
    const rim = add(head, new TorusGeometry(0.29, 0.032, 20, 72), dark); rim.position.copy(onFace(side * 0.34, 0.05, 0.14)); rim.rotation.y = side * 0.16
    const arm = new CatmullRomCurve3([new Vector3(side * 0.62, 0.08, 0.86), new Vector3(side * 0.86, 0.1, 0.45), new Vector3(side * 0.9, 0.08, 0)])
    add(head, new TubeGeometry(arm, 24, 0.026, 10), dark)
  }
  add(head, new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.07, 0.08, 1.02), new Vector3(0, 0.12, 1.06), new Vector3(0.07, 0.08, 1.02)]), 16, 0.03, 10), dark)
  add(head, new SphereGeometry(0.13, 32, 24), shade, 0, -0.12, 0.93).scale.set(1.05, 0.8, 0.85)

  // An open smile: it sits on the beard.
  const mouth = new Group(); head.add(mouth)
  const curve = (u: number) => Math.sqrt(Math.max(0, 1 - u * u))
  add(mouth, patch(0.29, () => -0.38, (u) => -0.38 - 0.25 * curve(u), 0.075), inside)
  add(mouth, patch(0.255, () => -0.385, (u) => -0.385 - 0.075 * Math.min(1, curve(u) * 1.6), 0.09), white)
  add(mouth, patch(0.17, (u) => -0.6 + 0.055 * curve(u), (u) => -0.6 - 0.01 * curve(u), 0.087), tongue)

  add(body, new CylinderGeometry(0.36, 0.38, 0.75, 48), shade, 0, -1.15, 0)
  const bust = add(body, new LatheGeometry(new SplineCurve([[0.44, 0.63], [0.58, 0.58], [0.82, 0.47], [1.08, 0.27], [1.25, -0.06], [1.34, -0.5], [1.36, -1.05]].map(([x, y]) => new Vector2(x, y))).getPoints(60).reverse(), 96), shirt, 0, -1.9, 0); bust.scale.z = 0.8
  const collar = add(body, new TorusGeometry(0.45, 0.055, 16, 64), shirt, 0, -1.27, 0); collar.rotation.x = Math.PI / 2; collar.scale.y = 0.82
  // The rings of the site on the shirt.
  const badge = new Group(); badge.position.set(0, -1.98, 1.02); badge.rotation.x = -0.2; body.add(badge)
  const ring = new TorusGeometry(0.17, 0.05, 20, 60)
  add(badge, ring, blue, -0.12).rotation.y = 0.25; add(badge, ring, orange, 0.12).rotation.y = -0.25
  body.add(head)

  const paints = [skin, shade, hair, beard, dark, shirt, eye, blue, orange, white, inside, tongue], colors = paints.map((one) => one.color.clone()), rough = paints.map((one) => one.roughness)
  for (const one of [inside, tongue, white]) one.side = DoubleSide
  let gold = 0, golden = false, yes = 0, no = 0
  return {
    body, head,
    /** Cast in gold, or back in color. */
    gild(value: boolean) { golden = value },
    react(good: boolean) { if (good) { yes = 1; no = 0 } else { no = 1; yes = 0 } },
    /** `x` and `y` are where to look, from -1 to 1. */
    move(dt: number, time: number, x: number, y: number, quiet: boolean) {
      const ease = quiet ? 1 : 1 - Math.exp(-dt * 6)
      yes = Math.max(0, yes - dt * 0.7); no = Math.max(0, no - dt * 0.7)
      const nod = quiet ? 0 : Math.sin(yes * 14) * yes * 0.16, shake = quiet ? 0 : Math.sin(no * 16) * no * 0.24
      head.rotation.x += (y * 0.3 - head.rotation.x) * ease; head.rotation.y += (x * 0.55 - head.rotation.y) * ease
      body.rotation.y += (x * 0.14 - body.rotation.y) * ease
      head.position.y = quiet ? 0 : Math.sin(time * 1.6) * 0.018 + nod * 0.4
      head.rotation.z = shake * 0.5; head.rotation.y += shake * 0.35; head.rotation.x += nod * 0.3
      const blink = quiet || time % 4.2 > 0.13 ? 1 : 0.12
      eyes.forEach((one) => { one.scale.y += (1.08 * blink - one.scale.y) * (quiet ? 1 : 0.6) })
      brows.forEach((one, i) => { one.position.y = 0.43 + yes * 0.07 - no * 0.05; one.rotation.z = Math.PI / 2 - (i ? 1 : -1) * (0.12 - no * 0.35) })
      const open = 1 - no * 0.75; mouth.scale.y = open; mouth.position.y = -0.42 * (1 - open)
      if (Math.abs(Number(golden) - gold) > 0.001) {
        gold += (Number(golden) - gold) * (quiet ? 1 : 1 - Math.exp(-dt * 5))
        paints.forEach((one, i) => {
          // Dark parts stay a little darker, so that the face still reads.
          const light = colors[i]!.getHSL({ h: 0, s: 0, l: 0 }).l
          one.color.copy(colors[i]!).lerp(new Color('#ffb52e').multiplyScalar(0.42 + light * 0.95), gold); one.metalness = gold; one.roughness = rough[i]! + (0.24 - rough[i]!) * gold; one.envMapIntensity = 0.45 + gold * 0.9
        })
      }
    },
    destroy() { body.traverse((item) => { if (item instanceof Mesh) item.geometry.dispose() }); paints.forEach((one) => one.dispose()) },
  }
}
