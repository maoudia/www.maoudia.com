// The first page of a book: its shelf, its title, its author, then a note or its neighbours.
import { face, fillWith, lines, type Pen } from './paint'

const LEFT = 60
const WIDTH = 390
const INK = '#1b1510'

/** Writes from top to bottom, and remembers how far it is. */
function writer(pen: Pen) {
  let y = 142
  return {
    skip: (space: number) => {
      y += space
    },
    fits: (rows: string[], step: number) => y + rows.length * step <= 700,
    write(rows: string[], step: number) {
      for (const row of rows) {
        pen.fillText(row, LEFT, y)
        y += step
      }
    },
  }
}
function paintPaper(pen: Pen) {
  pen.fillStyle = '#fbf4e4'
  pen.fillRect(0, 0, 512, 768)
  const fold = pen.createLinearGradient(0, 0, 90, 0)
  fillWith(
    pen,
    fold,
    [
      [0, '#6b4a2a66'],
      [1, '#6b4a2a00'],
    ],
    [90, 768],
  )
}
function writeNeighbours(pen: Pen, page: ReturnType<typeof writer>, own: Book[], { lang, font }: PageStyle) {
  if (!own.length) return
  pen.font = `650 22px ${font}`
  page.write([lang === 'fr' ? 'Sur la même étagère' : 'On the same shelf'], 38)
  pen.font = `450 22px ${font}`
  for (const one of own) {
    const rows = lines(pen, one.title, WIDTH)
    if (!page.fits(rows, 28)) break
    page.write(rows, 28)
    page.skip(8)
  }
}

export interface PageStyle {
  lang: 'en' | 'fr'
  font: string
}
/** `own` holds the other books of the same shelf. */
export const firstPage = (book: Book, own: Book[], style: PageStyle) =>
  face(512, 768, (pen) => {
    const { lang, font } = style
    paintPaper(pen)
    pen.textBaseline = 'middle'
    pen.fillStyle = shelves[book.shelf].color
    pen.font = `650 23px ${font}`
    pen.fillText(shelves[book.shelf][lang], LEFT, 78)
    const page = writer(pen)
    pen.fillStyle = INK
    pen.font = `720 40px ${font}`
    page.write(lines(pen, book.title, WIDTH), 48)
    pen.font = `500 24px ${font}`
    pen.fillStyle = '#5c4a38'
    page.write(lines(pen, book.author, WIDTH), 32)
    page.skip(40)
    pen.fillStyle = INK
    if (book.note) page.write(lines(pen, book.note[lang], WIDTH), 34)
    else writeNeighbours(pen, page, own, style)
  })
