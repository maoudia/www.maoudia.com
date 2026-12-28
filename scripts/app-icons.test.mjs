import assert from 'node:assert/strict'
import { test } from 'vitest'
import { companions, howTo, pieces, platforms } from '../app/brand/app-icons.ts'

const read = (file) => new TextDecoder().decode(file.bytes)
/** Every picture of a platform, with bytes that say which one it is. */
const drawnOf = (platform) =>
  pieces(platform).map(({ name, size }) => ({ name, bytes: new Uint8Array([size.w % 251]) }))
const app = { name: 'My app', color: '#112233' }

test('the platforms are the four a studio can fill', () => {
  assert.deepEqual(platforms, ['apple', 'android', 'web', 'windows'])
})

test('Apple: one opaque square for each width in pixels, and none twice', () => {
  const widths = [40, 60, 58, 87, 80, 120, 180, 20, 29, 76, 152, 167, 1024]
  assert.deepEqual(
    pieces('apple'),
    widths.map((w) => ({ name: `ios/AppIcon.appiconset/icon-${w}.png`, size: { w, h: w, solid: true } })),
  )
})
test('Apple: Contents.json gives a picture to each device, size and scale', () => {
  const [file, ...others] = companions('apple', [], app)
  assert.deepEqual(others, [])
  assert.equal(file.name, 'ios/AppIcon.appiconset/Contents.json')
  assert.match(read(file), /^\{\n {2}"images"[^]*\}\n$/)
  const line = ([idiom, points, scale, pixels]) => ({
    idiom,
    size: `${points}x${points}`,
    scale: `${scale}x`,
    filename: `icon-${pixels}.png`,
  })
  assert.deepEqual(JSON.parse(read(file)), {
    images: [
      ['iphone', 20, 2, 40],
      ['iphone', 20, 3, 60],
      ['iphone', 29, 2, 58],
      ['iphone', 29, 3, 87],
      ['iphone', 40, 2, 80],
      ['iphone', 40, 3, 120],
      ['iphone', 60, 2, 120],
      ['iphone', 60, 3, 180],
      ['ipad', 20, 1, 20],
      ['ipad', 20, 2, 40],
      ['ipad', 29, 1, 29],
      ['ipad', 29, 2, 58],
      ['ipad', 40, 1, 40],
      ['ipad', 40, 2, 80],
      ['ipad', 76, 1, 76],
      ['ipad', 76, 2, 152],
      ['ipad', 83.5, 2, 167],
      ['ios-marketing', 1024, 1, 1024],
    ].map(line),
    info: { author: 'xcode', version: 1 },
  })
})

test('Android: four pictures for each density, then the one of the store', () => {
  const densities = [
    ['mdpi', 48, 108],
    ['hdpi', 72, 162],
    ['xhdpi', 96, 216],
    ['xxhdpi', 144, 324],
    ['xxxhdpi', 192, 432],
  ]
  assert.deepEqual(pieces('android'), [
    ...densities.flatMap(([density, icon, layer]) => {
      const folder = `android/res/mipmap-${density}`
      return [
        { name: `${folder}/ic_launcher.png`, size: { w: icon, h: icon } },
        { name: `${folder}/ic_launcher_round.png`, size: { w: icon, h: icon, as: 'circle' } },
        { name: `${folder}/ic_launcher_foreground.png`, size: { w: layer, h: layer, layer: true, pad: 0.6 } },
        { name: `${folder}/ic_launcher_background.png`, size: { w: layer, h: layer, solid: true, bare: true } },
      ]
    }),
    { name: 'android/play-store-512.png', size: { w: 512, h: 512, solid: true } },
  ])
})
test('Android: two files join the ground and the subject', () => {
  const files = companions('android', [], app)
  assert.deepEqual(
    files.map((file) => file.name),
    ['ic_launcher', 'ic_launcher_round'].map((name) => `android/res/mipmap-anydpi-v26/${name}.xml`),
  )
  for (const file of files)
    assert.equal(
      read(file),
      `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`,
    )
})

test('web: the favicons, the Apple icon, and the installed icons with a safe copy', () => {
  assert.deepEqual(pieces('web'), [
    { name: 'web/favicon-16.png', size: { w: 16, h: 16 } },
    { name: 'web/favicon-32.png', size: { w: 32, h: 32 } },
    { name: 'web/favicon-48.png', size: { w: 48, h: 48 } },
    { name: 'web/apple-touch-icon.png', size: { w: 180, h: 180, solid: true } },
    { name: 'web/icon-192.png', size: { w: 192, h: 192 } },
    { name: 'web/maskable-192.png', size: { w: 192, h: 192, solid: true, pad: 0.78 } },
    { name: 'web/icon-512.png', size: { w: 512, h: 512 } },
    { name: 'web/maskable-512.png', size: { w: 512, h: 512, solid: true, pad: 0.78 } },
  ])
})
test('web: the manifest and the head name the pictures of the ZIP', () => {
  const files = companions('web', drawnOf('web'), app)
  assert.deepEqual(
    files.map((file) => file.name),
    ['web/favicon.ico', 'web/site.webmanifest', 'web/head.html'],
  )
  const [favicon, manifest, head] = files
  assert.deepEqual([favicon.bytes[4], favicon.bytes[6], favicon.bytes[22], favicon.bytes[38]], [3, 16, 32, 48])
  assert.deepEqual([...favicon.bytes.slice(-3)], [16, 32, 48])
  assert.deepEqual(JSON.parse(read(manifest)), {
    name: 'My app',
    short_name: 'My',
    start_url: '/',
    display: 'standalone',
    background_color: '#112233',
    theme_color: '#112233',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  })
  assert.equal(
    read(head),
    `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#112233">
`,
  )
})
test('web: a vector is added to the files and to the head', () => {
  const files = companions('web', drawnOf('web'), { ...app, svg: '<svg/>' })
  assert.deepEqual(
    files.map((file) => file.name),
    ['web/favicon.ico', 'web/icon.svg', 'web/site.webmanifest', 'web/head.html'],
  )
  assert.equal(read(files[1]), '<svg/>\n')
  assert.equal(read(files[3]).split('\n')[1], '<link rel="icon" href="/icon.svg" type="image/svg+xml">')
})

test('Windows: five tiles at five scales, rounded to a whole pixel, then the target sizes', () => {
  const tiles = {
    Square44x44Logo: [44, 55, 66, 88, 176],
    Square71x71Logo: [71, 89, 107, 142, 284],
    Square150x150Logo: [150, 188, 225, 300, 600],
    Square310x310Logo: [310, 388, 465, 620, 1240],
    StoreLogo: [50, 63, 75, 100, 200],
  }
  assert.deepEqual(pieces('windows'), [
    ...Object.entries(tiles).flatMap(([name, widths]) =>
      [100, 125, 150, 200, 400].map((scale, i) => ({
        name: `windows/Assets/${name}.scale-${scale}.png`,
        size: { w: widths[i], h: widths[i] },
      })),
    ),
    ...[16, 24, 32, 48, 256].map((w) => ({
      name: `windows/Assets/Square44x44Logo.targetsize-${w}.png`,
      size: { w, h: w },
    })),
  ])
})
test('Windows: app.ico holds the target sizes, in order', () => {
  const [file, ...others] = companions('windows', drawnOf('windows'), app)
  assert.deepEqual(others, [])
  assert.equal(file.name, 'windows/app.ico')
  assert.equal(file.bytes[4], 5)
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((i) => file.bytes[6 + i * 16]),
    [16, 24, 32, 48, 0],
  )
  assert.deepEqual([...file.bytes.slice(-5)], [16, 24, 32, 48, 5])
})

test('the guide says where each folder goes, in both languages', () => {
  const places = {
    apple: ['ios/AppIcon.appiconset', 'Assets.xcassets'],
    android: ['android/res', 'app/src/main/res', 'play-store-512.png'],
    web: ['web', 'head.html', '<head>'],
    windows: ['windows/Assets', 'app.ico'],
  }
  for (const lang of ['en', 'fr'])
    for (const platform of platforms)
      for (const place of places[platform]) assert.ok(howTo[lang][platform].includes(place), `${lang}: ${place}`)
})
