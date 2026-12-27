import assert from 'node:assert/strict'
import { test } from 'vitest'
import { cleanBase, wordsOf } from '../app/assistant/own-model.ts'
import { companions, pieces, platforms } from '../app/brand/app-icons.ts'
import { ico } from '../app/brand/ico.ts'
import { crc32, zip } from '../app/brand/zip.ts'

test('the ZIP has the checksum every tool expects, and one entry per file', async () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926)
  const bytes = new Uint8Array(
    await zip([
      { name: 'a.png', bytes: new Uint8Array([1, 2]) },
      { name: 'b.png', bytes: new Uint8Array([3]) },
    ]).arrayBuffer(),
  )
  const view = new DataView(bytes.buffer)
  assert.equal(view.getUint32(0, true), 0x04034b50)
  assert.equal(view.getUint16(bytes.length - 12, true), 2)
})
test('a key never leaves in clear, except to this machine', () => {
  assert.equal(cleanBase(' http://localhost:1234/v1/ '), 'http://localhost:1234/v1')
  assert.equal(cleanBase('https://a.example/v1'), 'https://a.example/v1')
  for (const bad of ['http://a.example/v1', 'javascript:alert(1)', 'nothing']) assert.throws(() => cleanBase(bad))
})
test('a word cut between two pieces of a stream is not lost', () => {
  const line = `data: ${JSON.stringify({ choices: [{ delta: { content: 'Hi' } }] })}\n`
  const [none, rest] = wordsOf(line.slice(0, 20), '')
  assert.equal(none, '')
  assert.deepEqual(wordsOf(line.slice(20), rest), ['Hi', ''])
  assert.equal(wordsOf('data: [DONE]\n', '')[0], '')
})
test('the favicon holds each picture, and says where it starts', () => {
  const file = ico([
    { size: 16, bytes: new Uint8Array([1, 2]) },
    { size: 256, bytes: new Uint8Array([3]) },
  ])
  const view = new DataView(file.buffer)
  assert.equal(view.getUint16(4, true), 2)
  assert.equal(file[6], 16)
  assert.equal(file[22], 0)
  assert.equal(view.getUint32(18, true), 38)
  assert.equal(view.getUint32(34, true), 40)
  assert.equal(file[40], 3)
})
test('the icons of an app have the names and the sizes that each tool reads', () => {
  const app = { name: 'My app', color: '#112233' }
  const made = Object.fromEntries(platforms.map((one) => [one, pieces(one)]))
  const read = (file) => new TextDecoder().decode(file.bytes)
  const drawn = Object.values(made)
    .flat()
    .map(({ name }) => ({ name, bytes: new Uint8Array([1]) }))
  const extra = (platform, more = {}) =>
    Object.fromEntries(companions(platform, drawn, { ...app, ...more }).map((one) => [one.name, one]))
  assert.equal(new Set(drawn.map((one) => one.name)).size, drawn.length)
  for (const { size } of Object.values(made).flat()) {
    assert.equal(size.w, size.h)
    assert.equal(size.w, Math.round(size.w))
  }
  // Xcode: each line of the list has its picture, at points times scale, without transparency.
  const { images } = JSON.parse(read(extra('apple')['ios/AppIcon.appiconset/Contents.json']))
  assert.equal(images.length, 18)
  assert.deepEqual(
    new Set(images.map((one) => `ios/AppIcon.appiconset/${one.filename}`)),
    new Set(made.apple.map((one) => one.name)),
  )
  for (const one of images)
    assert.equal(
      made.apple.find(({ name }) => name.endsWith(`/${one.filename}`)).size.w,
      parseFloat(one.size) * parseFloat(one.scale),
    )
  assert(made.apple.every(({ size }) => size.solid))
  // Android: five densities of four pictures, one for the store, and the two layers in a file.
  assert.equal(made.android.length, 21)
  assert.deepEqual(made.android.find((one) => one.name.endsWith('xxxhdpi/ic_launcher_foreground.png')).size, {
    w: 432,
    h: 432,
    layer: true,
    pad: 0.6,
  })
  assert.deepEqual(
    made.android.filter((one) => one.name.endsWith('/ic_launcher.png')).map((one) => one.size.w),
    [48, 72, 96, 144, 192],
  )
  assert.deepEqual(Object.keys(extra('android')), [
    'android/res/mipmap-anydpi-v26/ic_launcher.xml',
    'android/res/mipmap-anydpi-v26/ic_launcher_round.xml',
  ])
  // Web: what the page and the manifest ask for is in the folder.
  const plain = extra('web')
  const full = extra('web', { svg: '<svg/>' })
  const names = new Set([...made.web.map((one) => one.name), ...Object.keys(full)])
  assert.equal(plain['web/icon.svg'], undefined)
  assert(!read(plain['web/head.html']).includes('icon.svg'))
  assert.equal(read(full['web/icon.svg']), '<svg/>\n')
  const manifest = JSON.parse(read(full['web/site.webmanifest']))
  assert.equal(manifest.short_name, 'My')
  assert.deepEqual(
    manifest.icons.map((one) => one.purpose),
    [undefined, 'maskable', undefined, 'maskable'],
  )
  for (const path of [
    ...manifest.icons.map((one) => one.src),
    ...[...read(full['web/head.html']).matchAll(/href="([^"]+)"/g)].map((one) => one[1]),
  ])
    assert(names.has(`web${path}`), path)
  assert.equal(new DataView(full['web/favicon.ico'].bytes.buffer).getUint16(4, true), 3)
  assert.equal(made.windows.find((one) => one.name.endsWith('Square44x44Logo.scale-125.png')).size.w, 55)
  assert.equal(made.windows.length, 30)
  assert.equal(new DataView(extra('windows')['windows/app.ico'].bytes.buffer).getUint16(4, true), 5)
})
