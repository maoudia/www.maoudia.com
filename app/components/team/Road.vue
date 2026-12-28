<script setup lang="ts">
// The road from five agents to production. Circles are sound changes, squares are faults.
defineProps<{ label: string }>()
const canvas = useTemplateRef('canvas')
const color = { agent: '', person: '', error: '', line: '', ink: '', paper: '' }
let pen: CanvasRenderingContext2D
let width = 0
let height = 0
const isSmall = () => width < 640
const laneY = (lane: number) => ((lane + 0.5) * height) / LANES
const lanes = Array.from({ length: LANES }, (_, lane) => lane)

/** Takes the size of the page and the colors of the look. */
function layout() {
  const el = canvas.value!
  const css = getComputedStyle(el)
  const read = (name: string) => css.getPropertyValue(name)
  Object.assign(color, {
    agent: read('--agent'),
    person: read('--person'),
    error: read('--ui-error'),
    line: read('--ui-border-accented'),
    ink: read('--ui-text-highlighted'),
    paper: read('--ui-bg'),
  })
  width = el.clientWidth
  height = el.clientHeight
  const sharp = Math.min(2, devicePixelRatio)
  el.width = width * sharp
  el.height = height * sharp
  pen = el.getContext('2d')!
  pen.scale(sharp, sharp)
}
function fillShape(fill: string, shape: () => void) {
  pen.fillStyle = fill
  pen.beginPath()
  shape()
  pen.fill()
}
function drawLanes() {
  pen.lineWidth = 2
  pen.strokeStyle = color.line
  pen.beginPath()
  for (const lane of lanes) {
    pen.moveTo(width * 0.1, laneY(lane))
    pen.lineTo(width * 0.9, laneY(lane))
  }
  pen.stroke()
}
/** The last safeguard is a person. A safeguard that is off is an empty outline. */
function drawGate(gate: number, on: boolean) {
  const wide = isSmall() ? 10 : 14
  const full = gate === GATES_AT.length - 1 ? color.person : color.ink
  fillShape(on ? full : color.paper, () =>
    pen.roundRect(GATES_AT[gate]! * width - wide / 2, 6, wide, height - 12, wide / 2),
  )
  if (on) return
  pen.setLineDash([4, 6])
  pen.stroke()
  pen.setLineDash([])
}
function drawChange({ x: along, lane, bad, back }: Deliveries['changes'][number]) {
  const radius = isSmall() ? 5 : 7
  const x = along * width
  const y = laneY(lane) - (back ? radius * 1.6 : 0)
  fillShape(bad ? color.error : color.agent, () => {
    if (bad) pen.rect(x - radius, y - radius, radius * 2, radius * 2)
    else pen.arc(x, y, radius, 0, 7)
  })
}
function drawAgent(lane: number) {
  const size = Math.min((height / LANES) * 0.36, isSmall() ? 13 : 20)
  const x = width * 0.1
  const y = laneY(lane)
  fillShape(color.agent, () => pen.roundRect(x - size, y - size, size * 2, size * 2, size * 0.7))
  fillShape('white', () => {
    for (const side of [-1, 1])
      pen.roundRect(x + side * size * 0.38 - size * 0.13, y - size * 0.28, size * 0.26, size * 0.56, size * 0.13)
  })
}
/** Production shakes when a fault gets in. */
function drawProduction(alarm: number) {
  const box = isSmall() ? 26 : 44
  const x = width * 0.9 + (alarm ? Math.sin(alarm * 60) * 4 : 0)
  pen.strokeStyle = alarm ? color.error : color.ink
  pen.lineWidth = 3
  fillShape(color.paper, () => pen.roundRect(x - box / 2, 8, box, height - 16, 12))
  pen.stroke()
}
function draw({ changes, alarm }: Deliveries, gates: boolean[]) {
  pen.clearRect(0, 0, width, height)
  drawLanes()
  gates.forEach((on, gate) => drawGate(gate, on))
  changes.forEach(drawChange)
  lanes.forEach(drawAgent)
  drawProduction(alarm)
}
defineExpose({ canvas, layout, draw })
</script>

<template>
  <canvas ref="canvas" role="img" :aria-label="label" />
</template>
