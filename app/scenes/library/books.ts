// The books in 3D. The covers are the real ones. A book without an image gets a plain cover with its title.
import {
  BoxGeometry,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  Texture,
  Vector3,
  type Object3D,
} from 'three'
import { DEEP, easing, shortest, TALL } from './layouts'
import { face, fillWith, lines, mix } from './paint'
import { firstPage, type PageStyle } from './page'

type Cover = Awaited<ReturnType<typeof loadCover>>

/** The real cover, and the color of its edge for the spine. */
export async function loadCover(book: Book) {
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

const plainCover = (title: string, color: string, font: string) =>
  face(512, 666, (pen) => {
    const cloth = pen.createLinearGradient(0, 0, 512, 666)
    fillWith(
      pen,
      cloth,
      [
        [0, mix(color, '#ffffff', 0.16)],
        [0.55, color],
        [1, mix(color, '#05070f', 0.5)],
      ],
      [512, 666],
    )
    pen.fillStyle = 'white'
    pen.textBaseline = 'middle'
    pen.font = `760 54px ${font}`
    lines(pen, title, 420).forEach((line, i) => pen.fillText(line, 46, 88 + i * 62))
  })
function coverPicture(book: Book, cover: Cover, color: string, font: string) {
  const picture = cover ? new Texture(cover.image) : plainCover(book.title, color, font)
  picture.colorSpace = SRGBColorSpace
  picture.anisotropy = 8
  picture.needsUpdate = true
  return picture
}

/** What all the books are cut from. */
const createParts = () => ({
  paper: new MeshStandardMaterial({ color: '#efe4cc', roughness: 0.95 }),
  block: new BoxGeometry(1, 1, DEEP - 0.1),
  plate: new BoxGeometry(0.045, 1, DEEP).translate(0, 0, -DEEP / 2),
  back: new BoxGeometry(1, 1, 0.05),
})

function createBook(
  book: Book,
  cover: Cover,
  { paper, block, plate, back }: ReturnType<typeof createParts>,
  font: string,
) {
  const wide = 0.42 + (book.title.length % 4) * 0.06
  const tall = cover ? Math.min(TALL, (DEEP * cover.image.height) / cover.image.width) : 2.6
  const color = cover?.edge ?? shelves[book.shelf].color
  const front = new MeshStandardMaterial({ map: coverPicture(book, cover, color, font), roughness: 0.42 })
  const side = new MeshStandardMaterial({ color, roughness: 0.6 })
  const page = paper.clone()
  const leaves = new Mesh(block, [page, paper, paper, paper, paper, paper])
  leaves.scale.set(wide - 0.09, tall - 0.12, 1)
  leaves.position.z = 0.02
  const lid = new Mesh(plate, [front, front, side, side, side, side])
  lid.scale.y = tall
  const under = new Mesh(plate, side)
  under.scale.y = tall
  under.position.set(-wide / 2, 0, DEEP / 2)
  const spine = new Mesh(back, side)
  spine.scale.set(wide + 0.045, tall, 1)
  spine.position.z = DEEP / 2
  const hinge = new Group()
  hinge.position.set(wide / 2, 0, DEEP / 2)
  hinge.add(lid)
  const mesh = new Group()
  mesh.add(leaves, under, spine, hinge)
  return {
    mesh,
    hinge,
    page,
    tall,
    book,
    shelf: book.shelf,
    front,
    side,
    color: new Color(color),
    at: new Vector3(),
    yaw: 0,
  }
}
export type Item = ReturnType<typeof createBook>

export function createBooks(world: Object3D, books: Book[], covers: Cover[], font: string) {
  const parts = createParts()
  return books.map((book, index) => {
    const item = createBook(book, covers[index], parts, font)
    item.mesh.userData.index = index
    world.add(item.mesh)
    // They fly in from everywhere.
    item.mesh.position.set(Math.cos(index * 2.4) * 26, Math.sin(index * 1.7) * 18, 8 + (index % 5) * 6)
    item.mesh.rotation.set(index, index * 2, 0)
    return item
  })
}

/** The first page, written only when the book opens for the first time. */
export function writePage({ page, book }: Item, books: Book[], style: PageStyle) {
  if (page.map) return
  const own = books.filter((one) => one.shelf === book.shelf && one !== book)
  page.map = firstPage(book, own, style)
  page.color.set('white')
  page.needsUpdate = true
}

/** One step of a book to its place. Without motion, `dt` is infinite: it is there at once. */
export function moveBook(item: Item, index: number, to: { at: Vector3; yaw: number; open: boolean }, dt: number) {
  const { mesh, hinge } = item
  const own = easing(dt, to.open ? 5 : 2.6 + ((index * 13) % 10) * 0.28)
  mesh.position.lerp(to.at, own)
  mesh.rotation.x += -mesh.rotation.x * own
  mesh.rotation.y += shortest(to.yaw - mesh.rotation.y) * own
  hinge.rotation.y += ((to.open ? -2.75 : 0) - hinge.rotation.y) * easing(dt, to.open ? 2.4 : 7)
}
/** The books outside the subject go dark. */
export function lightBook({ front, side, color }: Item, lit: boolean) {
  const power = lit ? 1 : 0.14
  front.color.setScalar(power)
  side.color.copy(color).multiplyScalar(power)
}
