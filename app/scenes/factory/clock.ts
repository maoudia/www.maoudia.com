// Draws while the factory is in view, and waits with it.
export function createClock(draw: (dt: number) => void, still: () => boolean) {
  let frame = 0
  let running = false
  let before = 0
  const pauses = new Set<() => void>()
  function tick(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    draw(dt)
    frame = running && !still() ? requestAnimationFrame(tick) : 0
  }
  function wake() {
    if (frame || !running) return
    before = performance.now()
    frame = requestAnimationFrame(tick)
  }
  return {
    wake,
    /** One image now, when no other is on its way. */
    refresh() {
      if (!frame) draw(0)
    },
    run(value: boolean) {
      running = value
      if (value) wake()
    },
    rest(seconds: number) {
      if (still()) {
        draw(0)
        return Promise.resolve()
      }
      return new Promise<void>((done) => {
        const end = () => {
          clearTimeout(timer)
          pauses.delete(end)
          done()
        }
        const timer = setTimeout(end, seconds * 1000)
        pauses.add(end)
      })
    },
    stop() {
      running = false
      cancelAnimationFrame(frame)
    },
    /** Nobody waits for a factory that is gone. */
    endPauses: () => pauses.forEach((end) => end()),
  }
}
export type Clock = ReturnType<typeof createClock>
