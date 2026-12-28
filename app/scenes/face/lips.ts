// The lips read the text, letter by letter.
/** The shape of the mouth for a letter: open, round, width. */
type Shape = [open: number, round: number, width: number]
const LETTERS: Record<string, Shape> = {
  a: [0.62, 0, 1],
  e: [0.34, 0, 1.08],
  i: [0.2, 0, 1.18],
  y: [0.18, 0.4, 1],
  o: [0.42, 0.85, 1],
  u: [0.2, 1, 1],
  w: [0.16, 1, 1],
  m: [0, 0, 0.92],
  b: [0, 0, 0.92],
  p: [0, 0, 0.92],
  f: [0.07, 0, 1],
  v: [0.07, 0, 1],
  l: [0.26, 0, 1.02],
  r: [0.2, 0.35, 1],
  s: [0.1, 0, 1.12],
  t: [0.14, 0, 1.05],
}
export const letterShape = (letter: string): Shape => {
  const plain = letter.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  return LETTERS[plain] ?? (/\p{L}/u.test(plain) ? [0.16, 0, 1.03] : [0, 0, 1])
}

export function createLips() {
  let spoken: string[] = []
  /** The time left for this letter, in seconds. */
  let left = 0
  let shape = letterShape('')
  return {
    say(text: string) {
      spoken.push(...text.slice(0, 900))
    },
    hush() {
      spoken = []
    },
    left: () => spoken.length,
    /** The shape of the mouth `dt` seconds later. A stop in the text is a stop in the voice. */
    read(dt: number) {
      left -= dt
      if (left > 0) return shape
      const letter = spoken.shift() ?? ''
      left = /[.!?,;:]/.test(letter) ? 0.16 : 0.062
      shape = letterShape(letter)
      return shape
    },
  }
}
export type Lips = ReturnType<typeof createLips>
