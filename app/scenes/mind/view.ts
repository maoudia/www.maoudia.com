// Where the brain is seen from: its turn, the zoom and the move on the screen. Numbers only, no drawing.

/** From this zoom on, every neuron says its name. */
export const CLOSE = 1.9
/** The opening of the camera, in degrees, and half of what it sees at a distance of one. */
export const OPENING = 32
const HALF = Math.tan((OPENING * Math.PI) / 360)

const within = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value))
const lean = (tilt: number) => within(tilt, -0.6, 0.8)

export const createView = () => ({
  /** The size of the stage in pixels, and the distance of the camera. */
  wide: 1,
  high: 1,
  far: 0,
  /** In radians. `speed` stays after a drag, then fades. */
  turn: -0.42,
  tilt: 0.16,
  speed: 0,
  held: false,
  zoom: 1,
  zoomTo: 1,
  panX: 0,
  panY: 0,
  panToX: 0,
  panToY: 0,
})
export type View = ReturnType<typeof createView>

/** How much of the scene one pixel covers, at a distance of one. */
export const pixelAt = ({ high }: View, zoom: number) => (2 * HALF) / (high * zoom)

/** Zooms while the point under the pointer stays where it is. */
export function zoomAt(view: View, by: number, x = view.wide / 2, y = view.high / 2) {
  const { wide, high, far, zoomTo } = view
  const next = within(zoomTo * by, 1, 5)
  const move = (1 / zoomTo - 1 / next) * HALF * far
  const room = 1 - 1 / next
  view.panToX = within(view.panToX + ((x / wide) * 2 - 1) * move * (wide / high), -2 * room, 2 * room)
  view.panToY = within(view.panToY + (1 - (y / high) * 2) * move, -1.3 * room, 1.3 * room)
  view.zoomTo = next
}
export function resetZoom(view: View) {
  view.zoomTo = 1
  view.panToX = view.panToY = 0
}

/** Follows two fingers that move together, by pixels. The whole brain has nowhere to go. */
export function slide(view: View, x: number, y: number) {
  if (view.zoomTo <= 1) return
  const unit = (2 * HALF * view.far) / (view.high * view.zoomTo)
  view.panToX -= x * unit
  view.panToY += y * unit
}
/** Follows one finger, by pixels. */
export function drag(view: View, x: number, y: number) {
  view.speed = (x * 0.0022) / view.zoomTo
  view.turn += view.speed * 2
  view.tilt = lean(view.tilt + (y * 0.003) / view.zoomTo)
}
export function spin(view: View, x: number, y: number) {
  view.turn += x
  view.tilt = lean(view.tilt + y)
}
/** Turns by itself for `step` milliseconds, and almost stops when a person reads. */
export function drift(view: View, step: number, calm: boolean) {
  if (view.held) return
  view.turn += step * (calm || view.zoomTo > 1 ? 0.00001 : 0.00007) + (view.speed * step) / 16.7
  view.speed *= 0.94 ** (step / 16.7)
}
export function easeView(view: View, share: number) {
  view.zoom += (view.zoomTo - view.zoom) * share
  view.panX += (view.panToX - view.panX) * share
  view.panY += (view.panToY - view.panY) * share
}
