// The drawings of the studio that are vectors from the start: MAIDAF, and the two rings. The SVG file and the picture come from the same shapes.
import mona from '@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2?url'
import { cut, type Size, type Word } from './studio'

export const arts = ['mark', 'lines', 'tiles', 'plain'] as const
export const tints = {
  blue: { ground: '#2433ff', ink: '#ffffff', soft: '#dfe2ff', deep: '#1822cc', fresh: '#9cf0c4' },
  navy: { ground: '#0b1033', ink: '#ffffff', soft: '#c9cdf0', deep: '#2433ff', fresh: '#9cf0c4' },
  light: { ground: '#f4f5ff', ink: '#0b1033', soft: '#3c4270', deep: '#d6dbff', fresh: '#2433ff' },
  mint: { ground: '#9cf0c4', ink: '#0b1033', soft: '#24404a', deep: '#79dba9', fresh: '#2433ff' },
} as const
export type Tint = keyof typeof tints
export interface FlatBanner {
  art: (typeof arts)[number]
  tint: Tint
  title: string
  line: string
  call: string
}
export interface FlatIcon {
  tint: Tint | 'none'
  shape: 'square' | 'round' | 'circle'
}
interface Words {
  text: string
  x: number
  y: number
  size: number
  weight: number
  fill: string
}
export interface Drawing {
  w: number
  h: number
  shapes: string
  words: Words[]
}

const CORAL = '#ff5d3b';
  const NAVY = '#0b1033';
  const FONT = 'Bricolage Grotesque';
  const M = 'M14 46V19l18 18 18-18v27';
  const GAP = (weight: number) => (weight > 700 ? -0.03 : -0.005)
/** "MAIDAF" as an outline, 30 high, its feet at 47. */
const NAME = {
  w: 175.8,
  d: 'M3.14 47V17H14.09L21.91 38.59H22.14L29.77 17H40.23V47H33.32L33.73 24.45H33.23L24.55 47H18.55L10.05 24.45H9.55L9.95 47ZM43.14 47 53.32 17H64.05L74.23 47H66.23L59.05 22.73H58.32L51.14 47ZM49.18 41.36V36.45H69.27V41.36ZM77.09 47V17H84.55V47ZM93.36 47V41.09H102.05Q104.41 41.09 106 40.09Q107.59 39.09 108.39 37.09Q109.18 35.09 109.18 32.09Q109.18 29.68 108.68 27.95Q108.18 26.23 107.2 25.11Q106.23 24 104.7 23.45Q103.18 22.91 101.14 22.91H93.36V17H100.86Q106.45 17 110 18.77Q113.55 20.55 115.18 23.84Q116.82 27.14 116.82 31.73Q116.82 35.27 115.98 37.86Q115.14 40.45 113.68 42.2Q112.23 43.95 110.34 45.02Q108.45 46.09 106.39 46.55Q104.32 47 102.27 47ZM89.95 47V17H97.27V47ZM118.59 47 128.77 17H139.5L149.68 47H141.68L134.5 22.73H133.77L126.59 47ZM124.64 41.36V36.45H144.73V41.36ZM152.55 47V17H159.86V47ZM156.14 36.32V30.36H173.73V36.32ZM156.14 23.23V17H175.36V23.23Z',
}
const n = (value: number) => +value.toFixed(2)
/** The mark, `high` pixels high, its middle at x and y. */
const mark = (x: number, y: number, high: number, ink: string, dot = CORAL, line = 8) => {
  const k = high / 40
  return `<g transform="translate(${n(x - 32 * k)} ${n(y - 35 * k)}) scale(${n(k * 1000) / 1000})"><path d="${M}" fill="none" stroke="${ink}" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round"/>${dot && `<circle cx="32" cy="50" r="5" fill="${dot}"/>`}</g>`
}
const signature = (x: number, y: number, high: number, ink: string) => {
  const k = high / 40
  return `${mark(x + 22 * k, y, high, ink)}<path transform="translate(${n(x + 58 * k)} ${n(y - 32 * k)}) scale(${n(k * 1000) / 1000})" fill="${ink}" d="${NAME.d}"/>`
}
const signatureWide = (high: number) => ((58 + NAME.w) * high) / 40

function drawArt(art: FlatBanner['art'], tint: Tint, x: number, y: number, s: number) {
  const c = tints[tint]
  if (art === 'mark')
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(s * 0.5)}" fill="${c.deep}"/>${mark(x, y, s * 0.5, tint === 'light' ? '#2433ff' : tint === 'mint' ? NAVY : '#ffffff')}`
  if (art === 'lines') {
    // The same stroke, repeated like a wave: one of them carries the dot.
    const colors = [c.deep, c.deep, c.fresh, c.ink, c.deep, c.deep];
      const k = (s * 0.72) / 36
    return (
      colors
        .map(
          (color, i) =>
            `<path transform="translate(${n(x - 32 * k)} ${n(y - 32.5 * k + (i - 2.5) * s * 0.115)}) scale(${n(k * 1000) / 1000})" d="${M}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`,
        )
        .join('') + `<circle cx="${n(x)}" cy="${n(y + s * 0.42)}" r="${n(s * 0.045)}" fill="${CORAL}"/>`
    )
  }
  if (art === 'tiles') {
    const step = s / 3;
      const gap = step * 0.08;
      const side = step - gap;
      const ground = [c.deep, CORAL, c.fresh, c.ink, c.deep, c.deep, c.fresh, c.deep, CORAL];
      const what = 'm.qrmd.qm'
    return ground
      .map((color, i) => {
        const left = x - s / 2 + (i % 3) * step + gap / 2;
          const top = y - s / 2 + Math.floor(i / 3) * step + gap / 2;
          const cx = left + side / 2;
          const cy = top + side / 2;
          const dark =
            color === c.ink
              ? c.ground
              : color === CORAL || color === '#9cf0c4'
                ? NAVY
                : tint === 'light' && color === c.deep
                  ? '#2433ff'
                  : tint === 'mint' && color === c.deep
                    ? NAVY
                    : '#ffffff'
        const inside =
          {
            m: mark(cx, cy, side * 0.5, dark, color === CORAL ? '#ffffff' : CORAL),
            d: `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(side * 0.2)}" fill="${dark}"/>`,
            q: `<path d="M${n(left + side * 0.2)} ${n(top + side * 0.8)}a${n(side * 0.6)} ${n(side * 0.6)} 0 0 1 ${n(side * 0.6)} ${n(-side * 0.6)}v${n(side * 0.6)}z" fill="${dark}"/>`,
            r: `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(side * 0.24)}" fill="none" stroke="${dark}" stroke-width="${n(side * 0.11)}"/>`,
          }[what[i]!] ?? ''
        return `<rect x="${n(left)}" y="${n(top)}" width="${n(side)}" height="${n(side)}" rx="${n(side * 0.25)}" fill="${color}"/>${inside}`
      })
      .join('')
  }
  return ''
}

/** The words that fit in the box, as large as they can be. */
function set(piece: FlatBanner, box: { x: number; y: number; w: number; h: number }) {
  const pen = document.createElement('canvas').getContext('2d')!;
    const c = tints[piece.tint];
    const typed = piece.title
      .split('\n')
      .map((one) => one.trim())
      .filter(Boolean)
  const wide = (text: string, weight: number, size: number) => {
    pen.font = `${weight} ${size}px "${FONT}", system-ui, sans-serif`
    return pen.measureText(text).width + text.length * GAP(weight) * size
  }
  const choices =
    typed.length === 1 ? [1, 2, 3, 4, 5].map((count) => cut(typed[0]!, count, (text) => wide(text, 800, 100))) : [typed]
  const parts = (size: number) => ({
    top: Math.max(size * 0.5, box.h * 0.1),
    line: piece.line ? Math.max(size * 0.32, box.h * 0.055) : 0,
    call: piece.call ? Math.max(size * 0.3, box.h * 0.052) : 0,
  })
  const high = (rows: string[], size: number) => {
    const { top, line, call } = parts(size)
    return top * 1.75 + rows.length * size * 1.05 + line * 1.9 + call * 3.4
  }
  const fits = (rows: string[], size: number) => {
    const { top, line, call } = parts(size)
    return (
      Math.max(
        signatureWide(top),
        ...rows.map((one) => wide(one, 800, size)),
        line && wide(piece.line, 500, line),
        call && wide(piece.call, 750, call) + call * 2.8,
      ) <= box.w && high(rows, size) <= box.h
    )
  }
  let size = box.h * 0.5;
    let rows = typed
  for (; size > 5; size *= 0.97) {
    const found = choices.find((one) => fits(one, size))
    if (found) {
      rows = found
      break
    }
  }
  const { top, line, call } = parts(size);
    const words: Words[] = []
  let y = box.y + (box.h - high(rows, size)) / 2;
    let shapes = signature(box.x, y + top / 2, top, c.ink)
  y += top * 1.75
  for (const text of rows) {
    words.push({ text, x: box.x, y: y + size * 0.8, size, weight: 800, fill: c.ink })
    y += size * 1.05
  }
  if (line) {
    words.push({ text: piece.line, x: box.x, y: y + line * 1.3, size: line, weight: 500, fill: c.soft })
    y += line * 1.9
  }
  if (call) {
    const w = wide(piece.call, 750, call) + call * 2.8;
      const h = call * 2.6
    y += call * 0.8
    shapes += `<rect x="${n(box.x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(h / 2)}" fill="${CORAL}"/>`
    words.push({ text: piece.call, x: box.x + call * 1.4, y: y + h * 0.63, size: call, weight: 750, fill: NAVY })
  }
  return { shapes, words }
}

export function flatBanner(piece: FlatBanner, size: Size): Drawing {
  const { w, h } = size;
    const c = tints[piece.tint];
    const wide = w / h > 1.25;
    const ground = `<rect width="${w}" height="${h}" fill="${c.ground}"/>`
  if (!piece.title && !piece.line && !piece.call) {
    // Without words: a wallpaper. On a phone, the clock keeps the top.
    const s = Math.min(w, h) * (wide ? 0.6 : 0.74);
      const y = wide ? h / 2 : h * 0.58;
      const high = Math.min(h * 0.2, w * 0.13)
    return {
      w,
      h,
      words: [],
      shapes:
        ground +
        (piece.art === 'plain'
          ? signature((w - signatureWide(high)) / 2, y, high, c.ink)
          : drawArt(piece.art, piece.tint, w / 2, y, s)),
    }
  }
  const [sw, sh] = [w * (size.safe?.[0] ?? 0.9), h * (size.safe?.[1] ?? (wide ? 0.8 : 0.88))];
    const left = size.photo && wide ? w * (size.photo[0] + size.photo[2] + 0.03) : (w - sw) / 2;
    const room = w - (w - sw) / 2 - left;
    const y = (h - sh) / 2
  const art = piece.art !== 'plain';
    const s = wide ? Math.min(sh * 1.02, room * 0.38) : Math.min(sh * 0.46, sw)
  const { shapes, words } = set(
    piece,
    wide
      ? { x: left, y, w: art ? room - s - room * 0.05 : room, h: sh }
      : { x: left, y, w: sw, h: art ? sh * 0.48 : sh },
  )
  return {
    w,
    h,
    shapes:
      ground +
      drawArt(piece.art, piece.tint, wide ? left + room - s / 2 : w / 2, wide ? h / 2 : y + sh * 0.77, s) +
      shapes,
    words,
  }
}

const frame = (shape: FlatIcon['shape'], fill: string) =>
  `<rect width="64" height="64" rx="${{ square: 0, round: 14.4, circle: 32 }[shape]}" fill="${fill}"/>`
/** An icon of 64 units, whatever its size in pixels. */
export function flatIcon(piece: FlatIcon, size: Size): Drawing {
  const none = piece.tint === 'none' || size.layer;
    const tint = piece.tint === 'none' ? 'light' : piece.tint;
    const ink = none || tint === 'light' ? '#2433ff' : tint === 'mint' ? NAVY : '#ffffff'
  const tile =
    piece.tint === 'none'
      ? size.solid
        ? frame('square', '#ffffff')
        : ''
      : size.layer
        ? ''
        : frame(size.solid ? 'square' : (size.as ?? piece.shape), tints[tint].ground)
  return {
    w: size.w,
    h: size.w,
    words: [],
    shapes: `<g transform="scale(${n((size.w / 64) * 1e4) / 1e4})">${tile}${size.bare ? '' : mark(32, 32, (none && !size.layer ? 50 : 40) * (size.pad ?? 1), size.layer && tint !== 'light' && tint !== 'mint' && piece.tint !== 'none' ? '#ffffff' : ink)}</g>`,
  }
}
/** The two rings: flat colours, so that it stays a real vector. */
export function ringsIcon(ground: 'duo' | 'none', shape: FlatIcon['shape'], size: Size): Drawing {
  const duo = ground === 'duo';
    const [warm, cold] = duo ? ['#ffffff', '#dbeafe'] : ['#ff6900', '#2b7fff'];
    const k = (46 / 44) * (size.pad ?? 1)
  const back = duo
    ? `<defs><clipPath id="c">${frame(size.solid ? 'square' : (size.as ?? shape), '#fff')}</clipPath><linearGradient id="a" x2=".25" y2="1"><stop stop-color="#ffb067"/><stop offset="1" stop-color="#ff6a13"/></linearGradient><linearGradient id="b" x2=".25" y2="1"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="url(#a)"/><rect x="-30.4" y="-30.4" width="60.8" height="60.8" rx="13.4" transform="translate(12.8 39.7) rotate(-14.3)" fill="#fff" fill-opacity=".19" stroke="#fff" stroke-opacity=".5" stroke-width=".4"/><rect x="-32.6" y="-32.6" width="65.3" height="65.3" rx="14.4" transform="translate(64 42.2) rotate(12.6)" fill="url(#b)" stroke="#fff" stroke-opacity=".56" stroke-width=".4"/></g>`
    : ''
  return {
    w: size.w,
    h: size.w,
    words: [],
    shapes: `<g transform="scale(${n((size.w / 64) * 1e4) / 1e4})">${back}${size.bare ? '' : `<g transform="translate(${n(32 - 22 * k)} ${n(32 - 14 * k)}) scale(${n(k * 1000) / 1000})" fill="none" stroke-width="5.5"><circle cx="29.5" cy="14" r="10.5" stroke="${warm}"/><circle cx="14.5" cy="14" r="10.5" stroke="${cold}"/><path d="M22 6.65a10.5 10.5 0 0 0-2.95 6.2" stroke="${warm}"/></g>`}</g>`,
  }
}

const safe = (text: string) => text.replace(/[&<>"]/g, (one) => `&#${one.charCodeAt(0)};`)
const open = (one: Drawing) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${one.w}" height="${one.h}" viewBox="0 0 ${one.w} ${one.h}">`
let font: Promise<string> | undefined
/** The letters of MAIDAF, for the canvas and inside the SVG files. */
export const flatFont = () =>
  (font ??= (async () => {
    const bytes = await (await fetch('/fonts/bricolage.woff2')).arrayBuffer()
    document.fonts.add(await new FontFace(FONT, bytes, { weight: '200 800' }).load())
    return btoa(Array.from(new Uint8Array(bytes), (byte) => String.fromCharCode(byte)).join(''))
  })().catch((error) => {
    font = undefined
    throw error
  }))
/** A file that stands alone: the font travels inside when there are words. */
export async function svgOf(one: Drawing) {
  const style = one.words.length
    ? `<style>@font-face{font-family:"${FONT}";font-weight:200 800;src:url(data:font/woff2;base64,${await flatFont()})}</style>`
    : ''
  return `${open(one)}${style}${one.shapes}${one.words.map((word) => `<text x="${n(word.x)}" y="${n(word.y)}" font-family="${FONT}, sans-serif" font-weight="${word.weight}" font-size="${n(word.size)}" letter-spacing="${n(GAP(word.weight) * word.size)}" fill="${word.fill}">${safe(word.text)}</text>`).join('')}</svg>`
}
/** A scene in 3D is a picture, whatever the file. The words above it stay letters: sharp at any size, and easy to change. */
export async function svgOver(picture: HTMLCanvasElement, words: Word[], size: Size) {
  const font = new Uint8Array(await (await fetch(mona)).arrayBuffer());
    const letters = btoa(Array.from(font, (byte) => String.fromCharCode(byte)).join(''))
  const { width, height } = picture
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="0 0 ${width} ${height}"><style>@font-face{font-family:"Mona Sans";font-weight:200 900;src:url(data:font/woff2;base64,${letters})}</style><image width="${width}" height="${height}" href="${picture.toDataURL('image/jpeg', 0.93)}"/>${words.map((word) => `<text x="${n(word.x)}" y="${n(word.y)}" font-family="Mona Sans, sans-serif" font-weight="${word.weight}" font-size="${n(word.size)}" letter-spacing="${n(word.spacing)}"${word.middle ? ' text-anchor="middle"' : ''} fill="${safe(word.fill)}">${safe(word.text)}</text>`).join('')}</svg>`
}
/** The words are written by the canvas: a browser may draw an SVG picture before its font is ready. */
export async function paintFlat(target: HTMLCanvasElement, one: Drawing, scale = 1) {
  const image = new Image()
  image.src = `data:image/svg+xml,${encodeURIComponent(`${open(one)}${one.shapes}</svg>`)}`
  await image.decode()
  target.width = Math.round(one.w * scale)
  target.height = Math.round(one.h * scale)
  const pen = target.getContext('2d')!
  pen.drawImage(image, 0, 0, target.width, target.height)
  pen.scale(scale, scale)
  for (const word of one.words) {
    pen.font = `${word.weight} ${word.size}px "${FONT}", system-ui, sans-serif`
    pen.letterSpacing = `${GAP(word.weight) * word.size}px`
    pen.fillStyle = word.fill
    pen.fillText(word.text, word.x, word.y)
  }
}
