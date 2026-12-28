// The brain of the Mind page: a cloud of points folded like a cortex, one tapered fibre per link, and signals that run along them.
// The neurons are HTML: mind/crowd.ts tells where they are, keeps the lit ones apart, and the fibres bend to follow.
import { listenToHands } from './mind/hands'
import { createPicture } from './mind/picture'
import { resetZoom, spin, zoomAt } from './mind/view'

export { CLOSE } from './mind/view'

/** Draws when something moves and the stage is in view. */
function createFrames(picture: ReturnType<typeof createPicture>, still: () => boolean) {
  let frame = 0
  let visible = true
  function tick(now: number) {
    const quiet = still()
    picture.draw(now, quiet)
    frame = visible && !document.hidden && (!quiet || !picture.settled()) ? requestAnimationFrame(tick) : 0
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return {
    wake,
    show(value: boolean) {
      visible = value
      if (visible) wake()
    },
    stop: () => cancelAnimationFrame(frame),
  }
}

/** Follows the size of the stage, and if a person can see it. */
function watchStage(stage: HTMLElement, layout: () => void, show: (visible: boolean) => void) {
  const size = new ResizeObserver(layout)
  size.observe(stage)
  const seen = new IntersectionObserver(([entry]) => show(entry!.isIntersecting))
  seen.observe(stage)
  return () => {
    size.disconnect()
    seen.disconnect()
  }
}

// eslint-disable-next-line max-params -- MindGraph.vue calls it this way, and it is the only one
export function createMind(
  canvas: HTMLCanvasElement,
  mind: Mind,
  labels: HTMLElement[],
  still: () => boolean,
  onZoom: (zoom: number) => void,
) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const stage = canvas.parentElement!
  const picture = createPicture(renderer, mind, labels)
  const { view, crowd } = picture
  const { wake, show, stop } = createFrames(picture, still)
  const zoomed = () => {
    crowd.forget()
    onZoom(view.zoomTo)
    wake()
  }
  const zoomOn = (by: number, x?: number, y?: number) => {
    zoomAt(view, by, x, y)
    zoomed()
  }
  const letGo = listenToHands(stage, { view, wake, zoomAt: zoomOn })
  document.addEventListener('visibilitychange', wake)
  const layout = () => {
    picture.layout(stage)
    wake()
  }
  const leaveStage = watchStage(stage, layout, show)
  function dress() {
    picture.dress()
    wake()
  }
  dress()
  return {
    light(chosen: Set<number>, slow: boolean, middle?: number) {
      picture.light(chosen, slow, middle)
      wake()
    },
    dress,
    /** From the buttons: towards the lit neurons, or the middle. */
    zoom(by: number) {
      const middle = crowd.middle()
      zoomOn(by, middle?.x, middle?.y)
    },
    /** From the keyboard, in radians. */
    spin(x: number, y: number) {
      spin(view, x, y)
      wake()
    },
    fit() {
      resetZoom(view)
      zoomed()
    },
    destroy() {
      stop()
      leaveStage()
      letGo()
      document.removeEventListener('visibilitychange', wake)
      picture.destroy()
    },
  }
}
