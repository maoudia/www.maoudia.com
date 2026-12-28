// Fake but readable work on the two screens.
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'

type Pen = CanvasRenderingContext2D
const NIGHT = '#0b1226'
const ORANGE = '#ff8d47'
const BLUE = '#4d8df7'
const GREEN = '#7fc8a9'

function screen(width: number, height: number, paint: (pen: Pen) => void) {
  const board = document.createElement('canvas')
  board.width = width
  board.height = height
  paint(board.getContext('2d')!)
  const map = new CanvasTexture(board)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return new MeshBasicMaterial({ map, toneMapped: false })
}

/** One word of code, or one line of a message. */
function bar(pen: Pen, [x, y]: [number, number], width: number, color: string) {
  pen.fillStyle = color
  pen.beginPath()
  pen.roundRect(x, y, width, 13, 6.5)
  pen.fill()
}
function dot(pen: Pen, x: number, color: string) {
  pen.fillStyle = color
  pen.beginPath()
  pen.arc(x, 34, 11, 0, 7)
  pen.fill()
}

function paintFiles(pen: Pen) {
  for (let i = 0; i < 12; i++)
    bar(pen, [26 + (i % 3 ? 22 : 0), 76 + i * 38], [120, 96, 74, 110, 88][i % 5]!, i === 4 ? BLUE : '#2b3a63')
}
function paintCode(pen: Pen) {
  for (let line = 0; line < 15; line++) {
    let x = 240 + [0, 28, 56, 56, 28][line % 5]!
    for (let word = 0; word < 2 + (line % 3); word++) {
      const width = 40 + ((line * 37 + word * 53) % 84)
      bar(pen, [x, 32 + line * 35], width, [BLUE, '#c9d6f5', ORANGE, GREEN][(line + word * 2) % 4]!)
      x += width + 12
    }
  }
}
/** A person and an agent answer each other. */
function paintChat(pen: Pen) {
  for (let i = 0; i < 5; i++) {
    const mine = i % 2 === 0
    pen.fillStyle = mine ? '#c2410c' : '#1d4ed8'
    pen.beginPath()
    pen.roundRect(mine ? 760 : 664, 32 + i * 104, 240, 80, 20)
    pen.fill()
    bar(pen, [mine ? 784 : 688, 56 + i * 104], 170, '#ffffffd0')
    bar(pen, [mine ? 784 : 688, 82 + i * 104], 110, '#ffffff90')
  }
}
export const editor = () =>
  screen(1024, 576, (pen) => {
    pen.fillStyle = NIGHT
    pen.fillRect(0, 0, 1024, 576)
    pen.fillStyle = '#121c38'
    pen.fillRect(0, 0, 210, 576)
    pen.fillRect(640, 0, 384, 576)
    dot(pen, 34, ORANGE)
    dot(pen, 50, BLUE)
    paintFiles(pen)
    paintCode(pen)
    paintChat(pen)
  })

export const terminal = () =>
  screen(640, 400, (pen) => {
    const sky = pen.createLinearGradient(0, 0, 640, 400)
    sky.addColorStop(0, '#1d4ed8')
    sky.addColorStop(1, '#ff7a2f')
    pen.fillStyle = sky
    pen.fillRect(0, 0, 640, 400)
    pen.fillStyle = `${NIGHT}ee`
    pen.beginPath()
    pen.roundRect(60, 50, 520, 300, 22)
    pen.fill()
    pen.font = '600 30px "Geist Mono", ui-monospace, monospace'
    for (const [text, y, color] of [
      ['~ whoami', 112, GREEN],
      ['moncef', 156, '#ffffff'],
      ['~ git push', 214, GREEN],
      ['all checks passed', 258, '#9db6ea'],
    ] as const) {
      pen.fillStyle = color
      pen.fillText(text, 92, y)
    }
    pen.fillStyle = ORANGE
    pen.fillRect(92, 282, 18, 32)
  })
