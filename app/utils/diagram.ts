// Brings a Mermaid drawing to life: the parts appear in reading order, then a dot follows the arrows, one after the other.
const NODES = '.node, .cluster, .actor-top, g[id^="root-"], .labelBox, .note'
const ARROWS = '.edgePaths path, path.flowchart-link, path.relation, .messageLine0, .messageLine1'

export function animateDiagram(box: HTMLElement, visible: () => boolean) {
  const svg = box.querySelector('svg')
  if (!svg) return () => {}
  const arrows = [...svg.querySelectorAll<SVGGeometryElement>(ARROWS)].filter((one) => one.getTotalLength() > 4)
  const parts = [
    ...svg.querySelectorAll<SVGGraphicsElement>(`${NODES}, ${ARROWS}, .edgeLabels .edgeLabel, .messageText`),
  ].map((one) => ({ one, box: one.getBoundingClientRect() }))
  const frame = svg.getBoundingClientRect()
  const wide = frame.width > frame.height * 1.4
  parts.sort((a, b) => (wide ? a.box.x - b.box.x : a.box.y - b.box.y))
  const each = Math.min(110, 1600 / parts.length)
  parts.forEach(({ one }, i) => {
    const dashed = getComputedStyle(one).strokeDasharray !== 'none'
    if (arrows.includes(one as unknown as SVGGeometryElement) && !dashed) {
      const length = (one as unknown as SVGGeometryElement).getTotalLength()
      one.animate(
        [
          { strokeDasharray: `${length}`, strokeDashoffset: `${length}`, opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { strokeDasharray: `${length}`, strokeDashoffset: '0' },
        ],
        { duration: 550, delay: i * each, fill: 'backwards', easing: 'ease-out' },
      )
    } else one.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: i * each, fill: 'backwards' })
  })
  if (!arrows.length) return () => {}

  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  dot.setAttribute('r', '5')
  dot.style.cssText = 'fill:var(--person);stroke:var(--ui-bg);stroke-width:1.5;opacity:0'
  let raf = 0
  let at = -1
  let from = 0
  let gone = false
  const begin = performance.now() + parts.length * each + 500
  function step(now: number) {
    if (gone) return
    raf = requestAnimationFrame(step)
    if (now < begin || !visible()) return
    const arrow = arrows[Math.max(0, at)]!
    const length = arrow.getTotalLength()
    const done = (now - from) / Math.max(550, length * 7)
    if (at < 0 || done > 1.25) {
      at = (at + 1) % arrows.length
      from = now
      // In the same group as the arrow, so that both share one system of coordinates.
      arrows[at]!.parentNode!.appendChild(dot)
      return
    }
    const place = arrow.getPointAtLength(length * Math.min(1, done) ** 0.9)
    dot.setAttribute('cx', String(place.x))
    dot.setAttribute('cy', String(place.y))
    dot.style.opacity = done > 1 ? String(1 - (done - 1) * 4) : String(Math.min(1, done * 8))
  }
  raf = requestAnimationFrame(step)
  return () => {
    gone = true
    cancelAnimationFrame(raf)
    dot.remove()
  }
}
