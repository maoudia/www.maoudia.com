/** A favicon.ico with several sizes. Each one is a PNG, which every browser reads since Internet Explorer 11. */
export function ico(pictures: { size: number; bytes: Uint8Array }[]) {
  const head = 6 + pictures.length * 16;
    const all = new Uint8Array(head + pictures.reduce((sum, one) => sum + one.bytes.length, 0));
    const view = new DataView(all.buffer)
  view.setUint16(2, 1, true)
  view.setUint16(4, pictures.length, true)
  let at = head
  pictures.forEach(({ size, bytes }, i) => {
    const row = 6 + i * 16
    all[row] = all[row + 1] = size & 255 // 256 is written 0.
    view.setUint16(row + 4, 1, true)
    view.setUint16(row + 6, 32, true)
    view.setUint32(row + 8, bytes.length, true)
    view.setUint32(row + 12, at, true)
    all.set(bytes, at)
    at += bytes.length
  })
  return all
}
