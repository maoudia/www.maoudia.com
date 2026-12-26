// Everything of a brand in one ZIP: the drawings of the studio at every size, the files for a site, and the originals.
import { ico } from './ico'

export type Owner = 'moncef' | 'maidaf'
export interface File { name: string, bytes: Uint8Array }
export const bytesOf = async (blob: Blob) => new Uint8Array(await blob.arrayBuffer())
const text = (value: string) => new TextEncoder().encode(value)

/** The originals, which no studio has to draw. */
const ORIGINALS: Record<Owner, string[]> = {
  moncef: ['/images/brand/rings.svg', '/images/moncef.webp', '/images/moncef-bust.webp', ...brand.assistant.map((one) => one.file)],
  maidaf: [...brand.maidaf.map((one) => one.file), '/fonts/bricolage.woff2', '/fonts/bricolage-license.txt'],
}
export const originals = (owner: Owner) => Promise.all(ORIGINALS[owner].map(async (path): Promise<File> => {
  const response = await fetch(path); if (!response.ok) throw new Error(`${path}: ${response.status}`)
  return { name: `original/${path.split('/').at(-1)}`, bytes: await bytesOf(await response.blob()) }
}))

/** What a website needs next to its icons. */
export function siteFiles(owner: Owner, icons: File[], vector: boolean): File[] {
  const name = owner === 'maidaf' ? 'MAIDAF' : 'Moncef AOUDIA', color = owner === 'maidaf' ? '#2433ff' : '#e9f1fa'
  const small = [16, 32, 48].flatMap((size) => icons.filter((one) => one.name.endsWith(`favicon-${size}.png`)).map((one) => ({ size, bytes: one.bytes })))
  const manifest = { name, short_name: name.split(' ')[0], start_url: '/', display: 'standalone', background_color: color, theme_color: color, icons: [192, 512].map((size) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })).concat([{ src: '/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' } as never]) }
  const head = ['<link rel="icon" href="/favicon.ico" sizes="48x48">', ...(vector ? ['<link rel="icon" href="/icon.svg" type="image/svg+xml">'] : []), '<link rel="apple-touch-icon" href="/apple-180.png">', '<link rel="manifest" href="/site.webmanifest">', `<meta name="theme-color" content="${color}">`]
  return [{ name: 'icons/web/favicon.ico', bytes: ico(small) }, { name: 'icons/web/site.webmanifest', bytes: text(`${JSON.stringify(manifest, null, 2)}\n`) }, { name: 'icons/web/head.html', bytes: text(`${head.join('\n')}\n`) }]
}
export const readme = (owner: Owner, lang: Lang): File => {
  const own = owner === 'maidaf', colors = (own ? brand.maidafColors : brand.colors).map((one) => `  ${one.hex}  ${one.name[lang]}`).join('\n')
  return { name: 'README.txt', bytes: text(lang === 'fr'
    ? `${own ? 'MAIDAF' : 'Moncef AOUDIA'}\n${site.url}/fr/brand/\n\nbanners/     bannières, une par réseau\nicons/       icônes : réseaux, sites web, iPhone, Android, Windows\nwallpapers/  fonds d'écran\noriginal/    fichiers d'origine\n\nSite web : copiez icons/web et icons/apple/apple-180.png à la racine du site, puis collez head.html dans <head>.\n\nCouleurs\n${colors}\n`
    : `${own ? 'MAIDAF' : 'Moncef AOUDIA'}\n${site.url}/brand/\n\nbanners/     banners, one for each network\nicons/       icons: networks, websites, iPhone, Android, Windows\nwallpapers/  wallpapers\noriginal/    original files\n\nWebsite: copy icons/web and icons/apple/apple-180.png to the root of the site, then paste head.html in <head>.\n\nColours\n${colors}\n`) }
}
