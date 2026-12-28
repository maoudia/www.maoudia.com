// Where a headline is cut, and how large it can be. The same rules for the canvas and for the vectors.
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** A sentence cut in `count` lines that are as even as possible. */
function cut(text: string, count: number, wide: (text: string) => number) {
  const all = text.split(/\s+/).filter(Boolean)
  const fill = (max: number) =>
    all.reduce<string[]>((lines, word) => {
      const next = lines.length ? `${lines.at(-1)} ${word}` : word
      if (lines.length && wide(next) <= max) lines[lines.length - 1] = next
      else lines.push(word)
      return lines
    }, [])
  let low = 0
  let high = wide(all.join(' '))
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2
    if (fill(middle).length <= count) high = middle
    else low = middle
  }
  return fill(high)
}

/** The lines a person typed. Who writes on one line lets the banner choose where to cut. */
export function choicesOf(title: string, wide: (text: string) => number) {
  const typed = title
    .split('\n')
    .map((row) => row.trim())
    .filter(Boolean)
  const choices = typed.length === 1 ? [1, 2, 3, 4, 5].map((count) => cut(typed[0]!, count, wide)) : [typed]
  return { typed, choices }
}

/** The largest size, from `start` down to `least`, where one of the choices fits. */
export function largest(
  { typed, choices }: ReturnType<typeof choicesOf>,
  start: number,
  least: number,
  fits: (rows: string[], size: number) => boolean,
) {
  let size = start
  for (; size > least; size *= 0.97) {
    const rows = choices.find((one) => fits(one, size))
    if (rows) return { rows, size }
  }
  return { rows: typed, size }
}
