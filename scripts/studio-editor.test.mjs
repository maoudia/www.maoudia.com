import assert from 'node:assert/strict'
import { test } from 'vitest'
import { isColor, isThemed, themeFrom, themeOf } from '../app/brand/dress.ts'
import { groundShapes, svgBox, svgUrl } from '../app/brand/ground.ts'
import {
  cleanSize,
  canCrop,
  cleanTurn,
  cropTo,
  cutAt,
  leftOf,
  partOf,
  pullEdge,
  squareTrim,
  coverWith,
  createHistory,
  dragTo,
  extraFrame,
  frameAt,
  frameOf,
  gripOf,
  isCover,
  isExtra,
  layersIn,
  limitsOf,
  middleOf,
  reach,
  signPart,
  sidesOf,
  startLayers,
  stepLayer,
  zoomFrame,
} from '../app/brand/layers.ts'
import { editorText, patterns, themes } from '../shared/content/brand.ts'

const light = (color) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(color.slice(at, at + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (one, two) => {
  const [low, high] = [light(one), light(two)].sort((a, b) => a - b)
  return (high + 0.05) / (low + 0.05)
}
const full = { w: 400, h: 200 }
const still = { x: 0.5, y: 0.5, size: 0.5, turn: 0, opacity: 1 }
const photo = { id: 'p', kind: 'photo', src: 'a', ratio: 2, round: 0, effect: 'none', ...still }
const text = { id: 't', kind: 'text', text: 'ab\nabcd', color: '#ffffff', ...still }
const shape = (figure) => ({ id: figure, kind: 'shape', figure, color: '#ffffff', ...still })
const near = (one, two) => assert(Math.abs(one - two) < 1e-9, `${one} is not ${two}`)

test('the words and the button of every theme are easy to read on all its colours', () => {
  assert.equal(new Set(themes.map(({ id }) => id)).size, themes.length)
  // The cards show them in rows: a card has seven dots side by side.
  const base = themes.filter(({ path }) => !path)
  const darks = base.filter(({ dark }) => dark)
  assert.deepEqual([base.length - darks.length, darks.length, themes.length - base.length], [5, 5, 7])
  // A name of a company is not a name of a theme.
  const brands = /adeo|nordnet|zenika|massa|maidaf|lmkit|retroboard|orange/i
  for (const { id, name } of themes) assert.doesNotMatch([id, name.en, name.fr].join(' '), brands)
  for (const { id, colors, ink, soft, key, keyInk } of themes) {
    for (const color of colors) {
      assert(contrast(ink, color) >= 4.5, `${id}: ${ink} on ${color}`)
      assert(contrast(soft, color) >= 4.5, `${id}: ${soft} on ${color}`)
    }
    assert(contrast(key, keyInk) >= 4.5, `${id}: button`)
    // The button is seen on its ground too.
    assert(contrast(key, colors[0]) >= 3, `${id}: button on its ground`)
  }
})
test('a drawing wears a theme that exists, or follows its own light', () => {
  assert.equal(isThemed({ theme: 'own', pattern: 'plain' }), false)
  assert.equal(isThemed(undefined), false)
  assert.equal(isThemed({ theme: 'sage', pattern: 'plain' }), true)
  assert.equal(themeOf({ theme: 'sage', pattern: 'plain' }).colors[0], '#e3ebdd')
})
test('any colour makes a theme that is easy to read', () => {
  assert.deepEqual(['#7c3aed', '#7C3AED', '#fff', 'own', '#7c3aed0'].map(isColor), [true, true, false, false, false])
  const steps = ['00', '33', '66', '99', 'cc', 'ff']
  const all = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)))
  for (const color of all) {
    const { ink, colors, key, keyInk } = themeFrom(color)
    for (const one of [...colors.map((ground) => [ink, ground]), [key, keyInk]])
      assert(contrast(...one) >= 4.5, one.join(' on '))
  }
  assert.equal(themeFrom('#101010').dark, true)
  assert.equal(themeFrom('#f0f0f0').dark, false)
  assert.equal(isThemed({ theme: '#7c3aed', pattern: 'dots' }), true)
  assert.equal(themeOf({ theme: '#7c3aed', pattern: 'dots' }).colors[0], '#7c3aed')
})
test('a sign takes the room it has, with air on a background, and a person stands on the edge', () => {
  assert.deepEqual(signPart({ w: 200, h: 50 }, full, false), { w: 400, h: 100, x: 200, y: 100 })
  const airy = signPart({ w: 100, h: 100 }, full, true)
  near(airy.h, 200 / 1.32)
  assert.deepEqual([airy.x, airy.y], [200, 100])
  const person = signPart({ w: 100, h: 100, sits: true }, full, true)
  near(person.h, 200 / 1.16)
  near(person.y + person.h / 2, 200)
  assert.deepEqual(startLayers('sign'), startLayers('icon'))
})
test('each background is different, fills the picture and uses only the colours of its theme', () => {
  for (const theme of themes) {
    const drawn = patterns.map((pattern) => groundShapes(theme, pattern, full))
    assert.equal(new Set(drawn).size, patterns.length)
    for (const one of drawn) {
      assert(one.startsWith(`<rect width="400" height="200" fill="${theme.colors[0]}"/>`))
      assert(!/NaN|undefined/.test(one))
      for (const [color] of one.matchAll(/#[\da-f]{6}/g)) assert(theme.colors.includes(color), color)
    }
  }
  assert.equal(
    svgBox(full, 'x'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200">x</svg>',
  )
  assert.equal(svgUrl('<a #>'), 'data:image/svg+xml,%3Ca%20%23%3E')
})
test('every layer has a name in both languages', () => {
  for (const words of Object.values(editorText)) {
    assert.deepEqual(Object.keys(words.names), ['art', 'words', 'photo', 'text', 'sign', 'shape'])
    assert.deepEqual(Object.keys(words.patterns), [...patterns])
  }
})
test('a drawing starts with what the studio draws, at its place', () => {
  const place = { x: 0, y: 0, size: 1, turn: 0, opacity: 1 }
  assert.deepEqual(startLayers('icon'), [{ id: 'art', kind: 'art', ...place }])
  const both = [
    { id: 'art', kind: 'art', ...place },
    { id: 'words', kind: 'words', ...place },
  ]
  assert.deepEqual(startLayers('banner'), both)
  assert.deepEqual(startLayers('wall'), both)
  assert.deepEqual([...startLayers('wall'), photo, text].map(isExtra), [false, false, true, true])
})
test('the sides of a layer follow the short side of the picture, its letters and its ratio', () => {
  const wide = (row) => row.length * 0.5
  const sides = (layer, page = full) => sidesOf(layer, page, wide)
  assert.deepEqual(sides(photo), { w: 100, h: 50 })
  assert.deepEqual(sides({ ...photo, ratio: 0.5 }), { w: 50, h: 100 })
  assert.deepEqual(sides({ id: 's', kind: 'sign', src: 'a', ratio: 4, ...still }), { w: 100, h: 25 })
  assert.deepEqual(sides(shape('disc')), { w: 100, h: 100 })
  assert.deepEqual(sides(shape('capsule')), { w: 100, h: 100 / 2.6 })
  assert.deepEqual(sides(text), { w: 200, h: 224.00000000000003 })
  // An empty text can still be taken.
  assert.deepEqual(sides({ ...text, text: '' }), { w: 30, h: 112.00000000000001 })
})
test('a photo that fills the picture never shows its edges, in any size', () => {
  const cover = { ...photo, cover: true, size: 1 }
  assert.deepEqual(
    sidesOf(cover, full, () => 0),
    { w: 400, h: 200 },
  )
  const tall = { w: 100, h: 300 }
  const sides = sidesOf(cover, tall, () => 0)
  assert.deepEqual(sides, { w: 600, h: 300 })
  assert.deepEqual(middleOf({ ...cover, x: 9, y: 9 }, sides, tall), { x: 3, y: 0.5 })
  assert.deepEqual(middleOf({ ...cover, x: -9, y: 0.4 }, sides, tall), { x: -2, y: 0.5 })
  assert.deepEqual(
    sidesOf({ ...cover, size: 2 }, full, () => 0),
    { w: 800, h: 400 },
  )
  // Only a photo fills a picture: another layer ignores it.
  const sign = { id: 's', kind: 'sign', src: 'a', ratio: 4, cover: true, ...still }
  assert.equal(isCover(sign), false)
  assert.deepEqual(
    sidesOf(sign, full, () => 0),
    { w: 100, h: 25 },
  )
  assert.deepEqual(middleOf({ ...photo, x: 0.9 }, sides, tall), { x: 0.9, y: 0.5 })
  assert.deepEqual([cover, photo, text].map(isCover), [true, false, false])
  assert.deepEqual(limitsOf(cover), [1, 4])
})
test('a size stays between what can be seen and what makes sense', () => {
  assert.equal(cleanSize(photo, 0), 0.04)
  assert.equal(cleanSize(photo, 9), 4)
  assert.equal(cleanSize(text, 9), 1)
  assert.equal(cleanSize(text, 0), 0.02)
  assert.equal(cleanSize(startLayers('icon')[0], 0), 0.2)
  assert.equal(cleanSize({ ...photo, cover: true }, 0.5), 1)
  assert.equal(cleanSize(photo, 0.7), 0.7)
})
test('a rotation stays between -180 and 180, and holds on the straight angles', () => {
  assert.equal(cleanTurn(190), -170)
  assert.equal(cleanTurn(-200), 160)
  assert.equal(cleanTurn(360 * 3 + 12.34), 12.3)
  assert.equal(cleanTurn(43, 3), 45)
  assert.equal(cleanTurn(42, 3), 45)
  assert.equal(cleanTurn(41, 3), 41)
  assert.equal(cleanTurn(44), 44)
})
test('the frame of a layer says where it is on the picture', () => {
  const [art] = startLayers('icon')
  const moved = { ...art, x: 0.1, y: -0.1, size: 2, turn: 30 }
  assert.deepEqual(frameOf(moved, { x: 100, y: 100, w: 40, h: 20 }, full), {
    id: 'art',
    x: 0.35,
    y: 0.4,
    w: 0.2,
    h: 0.2,
    turn: 30,
  })
  assert.deepEqual(extraFrame({ ...photo, turn: 5 }, { w: 100, h: 50 }, full), {
    id: 'p',
    x: 0.5,
    y: 0.5,
    w: 0.25,
    h: 0.25,
    turn: 5,
  })
})
const frame = { id: 'p', x: 0.25, y: 0.5, w: 0.25, h: 0.25, turn: 0 }
test('a hand moves a layer, which holds on the middle and never leaves the picture', () => {
  const layer = { ...photo, x: 0.25 }
  const free = dragTo(layer, frame, { x: 0.1, y: 0.1 })
  near(free.place.x, 0.35)
  near(free.place.y, 0.6)
  assert.deepEqual(free.lines, { x: false, y: false })
  const held = dragTo(layer, frame, { x: 0.245, y: 0.005 })
  assert.deepEqual(held, { place: { x: 0.5, y: 0.5 }, lines: { x: true, y: true } })
  near(dragTo(layer, frame, { x: 9, y: -9 }).place.x, 1.2)
  near(dragTo(layer, frame, { x: 9, y: -9 }).place.y, -0.2)
  near(dragTo(layer, frame, { x: -9, y: 9 }).place.x, -0.2)
  near(dragTo(layer, frame, { x: -9, y: 9 }).place.y, 1.2)
  near(dragTo(layer, frame, { x: 0.245, y: 0 }, { snap: 0 }).place.x, 0.495)
  // An icon that shrinks its subject by two: the layer goes twice as far.
  near(dragTo(layer, frame, { x: 0.1, y: -0.1 }, { zoom: 0.5 }).place.x, 0.45)
  near(dragTo(layer, frame, { x: 0.1, y: -0.1 }, { zoom: 0.5 }).place.y, 0.3)
})
test('the frame follows an icon that leaves room, towards its middle or its foot', () => {
  const small = zoomFrame(frame, { by: 0.5 })
  assert.deepEqual(small, { ...frame, x: 0.375, y: 0.5, w: 0.125, h: 0.125 })
  assert.equal(zoomFrame({ ...frame, y: 0.2 }, { by: 0.5 }).y, 0.35)
  assert.equal(zoomFrame(frame, { by: 0.5, foot: true }).y, 0.75)
})
test('the corners turn with the frame, and stay where a hand can take them', () => {
  assert.deepEqual(gripOf(frame, [1, 1], full), { x: 0.375, y: 0.625 })
  const turned = gripOf({ ...frame, turn: 90 }, [1, 1], full)
  near(turned.x, 0.25 - 25 / 400)
  near(turned.y, 0.5 + 50 / 200)
  assert.deepEqual(gripOf({ ...frame, w: 3, h: 3 }, [-1, 1], full), { x: 0, y: 1 })
})
test('a finger takes what is in front, or what is already chosen', () => {
  assert.deepEqual(reach({ x: 0.5, y: 0.5 }, { x: 0.25, y: 0.5 }, full), { far: 100, angle: 0 })
  assert.equal(reach({ x: 0.25, y: 1 }, { x: 0.25, y: 0.5 }, full).angle, 90)
  const front = { ...frame, id: 'front' }
  const all = [frame, front]
  const at = { x: 0.3, y: 0.5 }
  assert.equal(frameAt(all, at, full).id, 'front')
  assert.equal(frameAt(all, at, full, 'p').id, 'p')
  assert.equal(frameAt(all, { x: 0.9, y: 0.5 }, full, 'p'), undefined)
  assert.equal(frameAt(all, { x: 0.25, y: 0.7 }, full), undefined)
  for (const [x, y] of [
    [0.25, 0.74],
    [0.49, 0.5],
    [0.37, 0.64],
  ])
    assert.equal(frameAt(all, { x, y }, full), undefined, `${x} ${y}`)
  const slanted = [{ ...frame, turn: 45 }]
  assert.equal(frameAt(slanted, { x: 0.32, y: 0.64 }, full).id, 'p')
  assert.equal(frameAt(slanted, { x: 0.32, y: 0.36 }, full), undefined)
  // Turned by 90 degrees, the frame is as high as it was wide.
  assert.equal(frameAt([{ ...frame, turn: 90 }], { x: 0.25, y: 0.7 }, full).id, 'p')
  assert.equal(frameAt([{ ...frame, turn: 90 }], { x: 0.35, y: 0.5 }, full), undefined)
})
test('an edge is cut, and what is left does not move', () => {
  const whole = { w: 100, h: 50 }
  const seen = (layer) => {
    const left = leftOf(whole, layer.trim)
    return { ...extraFrame(layer, left, full), dx: left.dx, dy: left.dy }
  }
  /** Where the middle of the whole photo is on the page, in pixels. */
  const origin = (layer) => {
    const { x, y, dx, dy } = seen(layer)
    const angle = (layer.turn * Math.PI) / 180
    const side = layer.flip ? -dx : dx
    return [
      x * 400 - (side * Math.cos(angle) - dy * Math.sin(angle)),
      y * 200 - (side * Math.sin(angle) + dy * Math.cos(angle)),
    ]
  }
  for (const layer of [photo, { ...photo, turn: 30 }, { ...photo, turn: -70, flip: true }])
    for (const side of [0, 1, 2, 3]) {
      let cut = { ...layer, trim: [0.1, 0.05, 0.1, 0.2] }
      const before = origin(cut)
      cut = { ...cut, ...cropTo(cut, side, 0.3, { frame: seen(cut), full }) }
      near(cutAt(cut, side), 0.3)
      const after = origin(cut)
      near(before[0], after[0])
      near(before[1], after[1])
    }
  const [art] = startLayers('icon')
  const part = { x: 200, y: 100, w: 100, h: 50 }
  // The drawing of the studio is larger and turned: a point of it stays where it was.
  const placeOf = (layer) => {
    const { x, y, turn } = frameOf(layer, partOf(part, layer), full)
    const { dx, dy } = leftOf(part, layer.trim)
    const angle = (turn * Math.PI) / 180
    const [px, py] = [dx * layer.size, dy * layer.size]
    return [
      x * 400 - px * Math.cos(angle) + py * Math.sin(angle),
      y * 200 - px * Math.sin(angle) - py * Math.cos(angle),
    ]
  }
  const big = { ...art, size: 2, turn: 40, x: 0.1 }
  const view = { frame: frameOf(big, part, full), full }
  for (const side of [0, 1, 2, 3]) {
    const cut = { ...big, ...cropTo(big, side, 0.4, view) }
    near(placeOf(cut)[0], placeOf(big)[0])
    near(placeOf(cut)[1], placeOf(big)[1])
  }
  // An icon that shrinks its subject by two: the frame is smaller, the layer moves the same.
  const plain = cropTo(big, 1, 0.4, view)
  const small = cropTo(big, 1, 0.4, { frame: zoomFrame(view.frame, { by: 0.5 }), full, zoom: 0.5 })
  near(plain.x, small.x)
  near(plain.y, small.y)
})
test('an edge follows the hand, and something always stays', () => {
  const view = { id: 'p', x: 0.5, y: 0.5, w: 0.25, h: 0.25, turn: 0 }
  const pull = (side, by, layer = photo, from = view) => pullEdge(layer, side, by, { frame: from, full }).trim[side]
  near(pull(3, { x: 0.05, y: 0 }), 0.2)
  near(pull(1, { x: -0.05, y: 0 }), 0.2)
  near(pull(0, { x: 0, y: 0.05 }), 0.2)
  near(pull(2, { x: 0, y: -0.05 }), 0.2)
  near(pull(3, { x: -1, y: 0 }), 0)
  near(pull(3, { x: 1, y: 0 }), 0.95)
  // Half is already cut: the same hand moves half as much of the photo.
  near(pull(3, { x: 0.05, y: 0 }, { ...photo, trim: [0, 0.5, 0, 0] }), 0.1)
  // Turned by 90 degrees, the left edge is at the top.
  near(pull(3, { x: 0, y: 0.1 }, photo, { ...view, turn: 90 }), 0.2)
  // In a mirror, the left edge cuts the right of the photo.
  near(pullEdge({ ...photo, flip: true }, 3, { x: 0.05, y: 0 }, { frame: view, full }).trim[1], 0.2)
  assert.deepEqual(squareTrim(photo, view, full), [0, 0.25, 0, 0.25])
  assert.deepEqual(
    squareTrim({ ...photo, trim: [0.5, 0, 0, 0] }, { ...view, w: 0.125, h: 0.5 }, full),
    [0.625, 0, 0.125, 0],
  )
})
test('only a picture has edges to cut', () => {
  const [art, words] = startLayers('banner')
  const sign = { id: 's', kind: 'sign', src: 'a', ratio: 4, ...still }
  const can = (flat) => [art, words, photo, { ...photo, cover: true }, sign, text].map((one) => canCrop(one, flat))
  assert.deepEqual(can(true), [true, false, true, false, true, false])
  assert.deepEqual(can(false), [false, false, true, false, true, false])
  const [cover] = coverWith([{ ...photo, trim: [0.1, 0, 0, 0] }], 'p', true)
  assert.equal(cover.trim, undefined)
})
test('a layer goes to the front or to the back, one step at a time', () => {
  const ids = (layers) => layers.map(({ id }) => id).join('')
  const all = ['a', 'b', 'c'].map((id) => ({ ...photo, id }))
  assert.equal(ids(stepLayer(all, 'a', 1)), 'bac')
  assert.equal(ids(stepLayer(all, 'c', -1)), 'acb')
  assert.equal(ids(stepLayer(all, 'b', -1)), 'bac')
  for (const [id, by] of [
    ['a', -1],
    ['c', 1],
    ['x', 1],
  ])
    assert.equal(ids(stepLayer(all, id, by)), 'abc')
  assert.equal(ids(all), 'abc')
})
test('a photo that fills goes behind everything, and comes back as a photo', () => {
  const layers = [...startLayers('banner'), { ...photo, turn: 20, x: 0.2, y: 0.1 }]
  const covered = coverWith(layers, 'p', true)
  assert.deepEqual(
    covered.map(({ id }) => id),
    ['p', 'art', 'words'],
  )
  assert.deepEqual(covered[0], { ...photo, cover: true, size: 1 })
  const back = coverWith(covered, 'p', false)
  assert.deepEqual(back[0], { ...photo, cover: false, size: 0.6 })
  assert.deepEqual(back.slice(1), startLayers('banner'))
  assert.deepEqual(coverWith(layers, 'art', true), layers)
  assert.deepEqual(coverWith(layers, 'x', true), layers)
})
test('the two halves of an app icon share the layers', () => {
  const cover = { ...photo, id: 'back', cover: true }
  const layers = [cover, ...startLayers('icon'), photo, { ...text, hidden: true }]
  const ids = (size) => layersIn(layers, size).map(({ id }) => id)
  assert.deepEqual(ids({}), ['back', 'art', 'p'])
  assert.deepEqual(ids({ layer: true }), ['art', 'p'])
  assert.deepEqual(ids({ bare: true }), ['back'])
})
test('an undo goes back by steps of the hand, and a redo comes again', () => {
  let state = 'a'
  const history = createHistory((next) => {
    const before = state
    state = next
    // The page sees what the undo wrote, like any other change.
    history.note(before, next, 0)
  }, 3)
  const go = (next, at) => {
    const before = state
    state = next
    history.note(before, next, at)
  }
  history.undo(state)
  assert.equal(state, 'a')
  go('b', 1000)
  go('c', 1700)
  go('d', 2401)
  assert.deepEqual(history.counts(), { past: 2, future: 0 })
  history.undo(state)
  assert.equal(state, 'c')
  history.undo(state)
  assert.equal(state, 'a')
  assert.deepEqual(history.counts(), { past: 0, future: 2 })
  history.redo(state)
  assert.equal(state, 'c')
  // A new change right after: it is its own step, and what was ahead is gone.
  go('e', 2402)
  assert.deepEqual(history.counts(), { past: 2, future: 0 })
  history.note('e', 'e', 9000)
  assert.equal(history.counts().past, 2)
  for (const at of [10000, 20000, 30000]) go(`f${at}`, at)
  assert.equal(history.counts().past, 3)
  // The same state again, after an undo then something else, is a change.
  history.undo(state)
  go('g', 40000)
  go('f20000', 50000)
  assert.equal(history.counts().past, 3)
  history.undo(state)
  history.clear()
  assert.deepEqual(history.counts(), { past: 0, future: 0 })
})
test('nothing to undo and nothing to redo at the start', () => {
  const written = []
  const history = createHistory((next) => written.push(next))
  assert.deepEqual(history.counts(), { past: 0, future: 0 })
  history.undo('a')
  history.redo('a')
  assert.deepEqual(written, [])
})
