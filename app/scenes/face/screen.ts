// How many pixels the assistant is drawn with. A slow machine gets fewer pixels rather than fewer images, but never big squares.
export function createScreen(canvas: HTMLCanvasElement) {
  let scale = Math.min(canvas.clientWidth < 160 ? 3 : 2, globalThis.devicePixelRatio || 1)
  let slow = 0
  const least = Math.min(1.5, scale)
  return {
    /** An image came. A phone that saves its battery draws 30 images a second: that is not slow. */
    count(late: boolean) {
      slow = Math.max(0, slow + (late ? 1 : -0.5))
      if (slow <= 24 || scale <= least) return
      scale = Math.max(least, scale * 0.8)
      slow = 0
    },
    fit() {
      const width = Math.max(1, Math.round(canvas.clientWidth * scale))
      const height = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width === width && canvas.height === height) return
      canvas.width = width
      canvas.height = height
    },
  }
}
