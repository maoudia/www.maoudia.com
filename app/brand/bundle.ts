// Everything of a brand in one ZIP: the drawings of the studio at every size, the files for a site, and the originals.
import { howTo, platforms, type File, type Platform } from './app-icons'

export type Owner = 'moncef' | 'maidaf'
export const bytesOf = async (blob: Blob) => new Uint8Array(await blob.arrayBuffer())
const text = (value: string) => new TextEncoder().encode(value)

/** The originals, which no studio has to draw. */
const ORIGINALS: Record<Owner, string[]> = {
  moncef: [
    '/images/brand/rings.svg',
    '/images/moncef.webp',
    '/images/moncef-bust.webp',
    ...brand.assistant.map((one) => one.file),
  ],
  maidaf: [...brand.maidaf.map((one) => one.file), '/fonts/bricolage.woff2', '/fonts/bricolage-license.txt'],
}
export const originals = (owner: Owner) =>
  Promise.all(
    ORIGINALS[owner].map(async (path): Promise<File> => {
      const response = await fetch(path)
      if (!response.ok) throw new Error(`${path}: ${response.status}`)
      return { name: `original/${path.split('/').at(-1)}`, bytes: await bytesOf(await response.blob()) }
    }),
  )

/** The name and the colour an installed site shows. */
export const appOf = (owner: Owner) =>
  owner === 'maidaf' ? { name: 'MAIDAF', color: '#2433ff' } : { name: 'Moncef AOUDIA', color: '#e9f1fa' }
export const guideTo = (list: readonly Platform[], lang: Lang): File => ({
  name: 'README.txt',
  bytes: text(`${list.map((one) => howTo[lang][one]).join('\n\n')}\n`),
})
export const readme = (owner: Owner, lang: Lang): File => {
  const own = owner === 'maidaf';
    const colors = (own ? brand.maidafColors : brand.colors).map((one) => `  ${one.hex}  ${one.name[lang]}`).join('\n')
  return {
    name: 'README.txt',
    bytes: text(
      lang === 'fr'
        ? `${own ? 'MAIDAF' : 'Moncef AOUDIA'}\n${site.url}/fr/brand/\n\nbanners/     bannières, une par réseau\nicons/       icônes pour les réseaux\napps/        icônes d'application : iPhone et iPad, Android, web, Windows\nwallpapers/  fonds d'écran\noriginal/    fichiers d'origine\n\n${platforms.map((one) => `apps/${howTo.fr[one]}`).join('\n')}\n\nCouleurs\n${colors}\n`
        : `${own ? 'MAIDAF' : 'Moncef AOUDIA'}\n${site.url}/brand/\n\nbanners/     banners, one for each network\nicons/       icons for the networks\napps/        app icons: iPhone and iPad, Android, web, Windows\nwallpapers/  wallpapers\noriginal/    original files\n\n${platforms.map((one) => `apps/${howTo.en[one]}`).join('\n')}\n\nColours\n${colors}\n`,
    ),
  }
}
