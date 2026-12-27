// What the brand page gives away: a picture from a canvas, and the download itself.
/** The kind of file that was asked. A PNG that is too heavy for the network becomes a JPEG, as good as it can be. */
export async function fileOf(canvas: HTMLCanvasElement, max = Infinity, type: 'png' | 'webp' | 'jpg' = 'png') {
  const make = (type: string, quality?: number) =>
    new Promise<Blob>((done, fail) =>
      canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('No picture'))), type, quality),
    )
  const png = type === 'png' && (await make('image/png'))
  if (png && png.size <= max) return { blob: png, type: 'png' }
  for (let quality = 0.94; ; quality -= 0.08) {
    const blob = await make(type === 'webp' ? 'image/webp' : 'image/jpeg', quality)
    if (blob.size <= max || quality < 0.4)
      return { blob, type: { 'image/webp': 'webp', 'image/png': 'png' }[blob.type] ?? 'jpg' }
  }
}

export function saveFile(blob: Blob, name: string) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name })
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
