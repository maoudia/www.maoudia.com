// Draws while the desk is in view, and one image at a time for a person who wants no motion.
export function createFrames(draw: (dt: number) => void, still: () => boolean) {
  let frame = 0
  let running = false
  let before = 0
  function tick(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    draw(dt)
    frame = running && !still() ? requestAnimationFrame(tick) : 0
  }
  /** Something changed: show it now, or in the next image. */
  function refresh() {
    if (still() || !running) return draw(0)
    if (frame) return
    before = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function run(value: boolean) {
    running = value
    if (value) return refresh()
    cancelAnimationFrame(frame)
    frame = 0
  }
  return { refresh, run }
}
