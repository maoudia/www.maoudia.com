// A ZIP file without compression: the pictures are already compressed. https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
export const crc32 = (bytes: Uint8Array) => {
  let c = ~0
  for (const byte of bytes) c = table[(c ^ byte) & 255]! ^ (c >>> 8)
  return ~c >>> 0
}
export function zip(files: { name: string; bytes: Uint8Array }[]) {
  const parts: Uint8Array[] = [];
    const list: Uint8Array[] = []
  let at = 0
  const record = (length: number, fields: [number, number, 2 | 4][]) => {
    const view = new DataView(new ArrayBuffer(length))
    for (const [where, value, size] of fields)
      if (size === 2) view.setUint16(where, value, true)
      else view.setUint32(where, value, true)
    return new Uint8Array(view.buffer)
  }
  for (const { name, bytes } of files) {
    const label = new TextEncoder().encode(name);
      const crc = crc32(bytes);
      const n = bytes.length
    // Names are UTF-8 (0x800), the date is the first of January 1980.
    parts.push(
      record(30, [
        [0, 0x04034b50, 4],
        [4, 20, 2],
        [6, 0x800, 2],
        [12, 33, 2],
        [14, crc, 4],
        [18, n, 4],
        [22, n, 4],
        [26, label.length, 2],
      ]),
      label,
      bytes,
    )
    list.push(
      record(46, [
        [0, 0x02014b50, 4],
        [4, 20, 2],
        [6, 20, 2],
        [8, 0x800, 2],
        [14, 33, 2],
        [16, crc, 4],
        [20, n, 4],
        [24, n, 4],
        [28, label.length, 2],
        [42, at, 4],
      ]),
      label,
    )
    at += 30 + label.length + n
  }
  const size = list.reduce((sum, one) => sum + one.length, 0)
  return new Blob(
    [
      ...parts,
      ...list,
      record(22, [
        [0, 0x06054b50, 4],
        [8, files.length, 2],
        [10, files.length, 2],
        [12, size, 4],
        [16, at, 4],
      ]),
    ] as BlobPart[],
    { type: 'application/zip' },
  )
}
