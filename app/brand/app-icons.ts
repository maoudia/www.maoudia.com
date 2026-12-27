// The icons of an app, as the tools want them: the folder of Xcode, the resources of Android Studio, the root of a website, the assets of Windows.
// `pieces` says what to draw, `companions` writes the files that go with the pictures.
import { ico } from './ico.ts'
import type { Size } from './studio.ts'

export const platforms = ['apple', 'android', 'web', 'windows'] as const
export type Platform = (typeof platforms)[number]
export interface Piece {
  name: string
  size: Size
}
export interface File {
  name: string
  bytes: Uint8Array
}

/** Idiom, points, scales: https://developer.apple.com/documentation/xcode/configuring-your-app-icon */
const APPLE: [string, number, number[]][] = [
  ['iphone', 20, [2, 3]],
  ['iphone', 29, [2, 3]],
  ['iphone', 40, [2, 3]],
  ['iphone', 60, [2, 3]],
  ['ipad', 20, [1, 2]],
  ['ipad', 29, [1, 2]],
  ['ipad', 40, [1, 2]],
  ['ipad', 76, [1, 2]],
  ['ipad', 83.5, [2]],
  ['ios-marketing', 1024, [1]],
]
const SET = 'ios/AppIcon.appiconset';
  const appleIcons = APPLE.flatMap(([idiom, points, scales]) =>
    scales.map((scale) => ({
      idiom,
      size: `${points}x${points}`,
      scale: `${scale}x`,
      filename: `icon-${points * scale}.png`,
    })),
  )
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
/** Name, width at 100 %. https://learn.microsoft.com/windows/apps/design/style/iconography/app-icon-construction */
const TILES: [string, number][] = [
  ['Square44x44Logo', 44],
  ['Square71x71Logo', 71],
  ['Square150x150Logo', 150],
  ['Square310x310Logo', 310],
  ['StoreLogo', 50],
]
const FAVICONS = [16, 32, 48];
  const WINDOWS = [16, 24, 32, 48, 256]
const square = (w: number, more: Partial<Size> = {}): Size => ({ w, h: w, ...more })

export function pieces(platform: Platform): Piece[] {
  // Apple refuses transparency, and cuts the corners itself.
  if (platform === 'apple')
    return [...new Set(appleIcons.map((one) => one.filename))].map((name) => ({
      name: `${SET}/${name}`,
      size: square(parseFloat(name.slice(5)), { solid: true }),
    }))
  if (platform === 'android')
    return [
      ...Object.entries(DENSITIES).flatMap(([name, k]) =>
        [
          { name: `ic_launcher.png`, size: square(48 * k) },
          { name: 'ic_launcher_round.png', size: square(48 * k, { as: 'circle' }) },
          // The phone moves the two layers, and cuts them in its own shape: only the middle is always seen.
          { name: 'ic_launcher_foreground.png', size: square(108 * k, { layer: true, pad: 0.6 }) },
          { name: 'ic_launcher_background.png', size: square(108 * k, { solid: true, bare: true }) },
        ].map((one) => ({ ...one, name: `android/res/mipmap-${name}/${one.name}` })),
      ),
      { name: 'android/play-store-512.png', size: square(512, { solid: true }) },
    ]
  if (platform === 'web')
    return [
      ...FAVICONS.map((w) => ({ name: `web/favicon-${w}.png`, size: square(w) })),
      { name: 'web/apple-touch-icon.png', size: square(180, { solid: true }) },
      ...[192, 512].flatMap((w) => [
        { name: `web/icon-${w}.png`, size: square(w) },
        { name: `web/maskable-${w}.png`, size: square(w, { solid: true, pad: 0.78 }) },
      ]),
    ]
  return [
    ...TILES.flatMap(([name, w]) =>
      [100, 125, 150, 200, 400].map((scale) => ({
        name: `windows/Assets/${name}.scale-${scale}.png`,
        size: square(Math.round((w * scale) / 100)),
      })),
    ),
    ...WINDOWS.map((w) => ({ name: `windows/Assets/Square44x44Logo.targetsize-${w}.png`, size: square(w) })),
  ]
}

const write = (name: string, value: string): File => ({ name, bytes: new TextEncoder().encode(`${value}\n`) });
  const json = (name: string, value: unknown) => write(name, JSON.stringify(value, null, 2))
const adaptive =
  '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_launcher_background" />\n    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n</adaptive-icon>'
export function companions(
  platform: Platform,
  drawn: File[],
  app: { name: string; color: string; svg?: string },
): File[] {
  const holds = (sizes: number[], name: (size: number) => string) =>
    ico(sizes.map((size) => ({ size, bytes: drawn.find((one) => one.name === name(size))!.bytes })))
  if (platform === 'apple')
    return [json(`${SET}/Contents.json`, { images: appleIcons, info: { author: 'xcode', version: 1 } })]
  if (platform === 'android')
    return ['ic_launcher', 'ic_launcher_round'].map((name) =>
      write(`android/res/mipmap-anydpi-v26/${name}.xml`, adaptive),
    )
  if (platform === 'windows')
    return [
      {
        name: 'windows/app.ico',
        bytes: holds(WINDOWS, (size) => `windows/Assets/Square44x44Logo.targetsize-${size}.png`),
      },
    ]
  const icon = (kind: string, size: number, purpose?: string) => ({
    src: `/${kind}-${size}.png`,
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  })
  return [
    { name: 'web/favicon.ico', bytes: holds(FAVICONS, (size) => `web/favicon-${size}.png`) },
    ...(app.svg ? [write('web/icon.svg', app.svg)] : []),
    json('web/site.webmanifest', {
      name: app.name,
      short_name: app.name.split(' ')[0],
      start_url: '/',
      display: 'standalone',
      background_color: app.color,
      theme_color: app.color,
      icons: [192, 512].flatMap((size) => [icon('icon', size), icon('maskable', size, 'maskable')]),
    }),
    write(
      'web/head.html',
      [
        '<link rel="icon" href="/favicon.ico" sizes="48x48">',
        ...(app.svg ? ['<link rel="icon" href="/icon.svg" type="image/svg+xml">'] : []),
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
        '<link rel="manifest" href="/site.webmanifest">',
        `<meta name="theme-color" content="${app.color}">`,
      ].join('\n'),
    ),
  ]
}
/** Where each folder goes. */
export const howTo: Record<Lang, Record<Platform, string>> = {
  en: {
    apple: 'ios/AppIcon.appiconset: in Xcode, replace the folder of the same name in Assets.xcassets.',
    android: 'android/res: copy it over app/src/main/res. play-store-512.png goes to the Play Console.',
    web: 'web: copy its files to the root of the site, then paste head.html in <head>.',
    windows: 'windows/Assets: copy it over the Assets folder of the project. app.ico is for a classic program.',
  },
  fr: {
    apple: 'ios/AppIcon.appiconset : dans Xcode, remplacez le dossier du même nom dans Assets.xcassets.',
    android: 'android/res : copiez-le sur app/src/main/res. play-store-512.png va dans la Play Console.',
    web: 'web : copiez ses fichiers à la racine du site, puis collez head.html dans <head>.',
    windows: 'windows/Assets : copiez-le sur le dossier Assets du projet. app.ico sert pour un programme classique.',
  },
}
