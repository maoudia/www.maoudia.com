// The letters of MAIDAF, for the canvas and inside the SVG files.
export const FLAT_FONT = 'Bricolage Grotesque'
/** The space between letters, for a size of 1. */
export const gapOf = (weight: number) => (weight > 700 ? -0.03 : -0.005)
/** Two decimals are enough for a drawing. */
export const short = (value: number) => +value.toFixed(2)
export const base64 = (bytes: ArrayBuffer) =>
  btoa(Array.from(new Uint8Array(bytes), (byte) => String.fromCharCode(byte)).join(''))

async function loadFont() {
  const bytes = await (await fetch('/fonts/bricolage.woff2')).arrayBuffer()
  document.fonts.add(await new FontFace(FLAT_FONT, bytes, { weight: '200 800' }).load())
  return base64(bytes)
}
let font: Promise<string> | undefined
/** Loads the font once, and gives it as base64. A failure is not remembered. */
export const flatFont = () =>
  (font ??= loadFont().catch((error) => {
    font = undefined
    throw error
  }))
