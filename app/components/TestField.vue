<script setup lang="ts">
// 8,000 dots, one per automated test of RetroBoard. They turn on in a wave, then follow the pointer.
const canvas = useTemplateRef('canvas')
const { t } = useSite()
const TOTAL = 8000
let frame = 0
let cleanup = () => {}

onMounted(() => {
  const el = canvas.value!
  const pen = el.getContext('2d')!
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let columns = 0, gap = 0, width = 0, height = 0, start = 0, visible = false
  let pointer: [number, number] | undefined
  let colors: [string, string, string] = ['', '', '']

  function draw(now: number) {
    frame = 0
    const wave = still ? 9 : (now - start) / 1800
    pen.clearRect(0, 0, width, height)
    const buckets = [new Path2D(), new Path2D(), new Path2D()]
    for (let i = 0; i < TOTAL; i++) {
      const cx = i % columns, cy = Math.floor(i / columns)
      const x = (cx + 0.5) * gap, y = (cy + 0.5) * gap
      const on = wave > (cx / columns) * 0.8 + ((i * 7919) % 97) / 330
      let r = gap * 0.27, bucket = on ? 1 : 0
      if (pointer) {
        const near = Math.max(0, 1 - Math.hypot(x - pointer[0], y - pointer[1]) / 90)
        r += near * gap * 0.3
        if (near > 0.15) bucket = 2
      }
      buckets[bucket]!.moveTo(x + r, y); buckets[bucket]!.arc(x, y, r, 0, 7)
    }
    buckets.forEach((path, i) => { pen.fillStyle = colors[i]!; pen.fill(path) })
    if (wave < 1.2 && visible) request()
  }
  const request = () => { frame ||= requestAnimationFrame(draw) }
  function layout() {
    const style = getComputedStyle(el), scale = devicePixelRatio
    colors = [style.getPropertyValue('--ui-bg-accented'), style.getPropertyValue('--agent'), style.getPropertyValue('--person')]
    width = el.clientWidth
    columns = width < 640 ? 100 : 200
    gap = width / columns; height = gap * Math.ceil(TOTAL / columns)
    el.style.height = `${height}px`; el.width = width * scale; el.height = height * scale
    pen.scale(scale, scale); request()
  }
  const size = new ResizeObserver(layout); size.observe(el.parentElement!)
  const theme = new MutationObserver(layout); theme.observe(document.documentElement, { attributeFilter: ['class'] })
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) { start ||= performance.now(); request() } }, { threshold: 0.2 })
  seen.observe(el)
  el.onpointermove = (event) => { pointer = [event.offsetX, event.offsetY]; request() }
  el.onpointerleave = () => { pointer = undefined; request() }
  cleanup = () => { size.disconnect(); theme.disconnect(); seen.disconnect(); cancelAnimationFrame(frame) }
})
onBeforeUnmount(() => cleanup())
</script>

<template>
  <figure>
    <div><canvas ref="canvas" class="block aspect-[5/1] w-full max-sm:aspect-[5/4]" role="img" :aria-label="t.proofDots" /></div>
    <figcaption class="mt-3 text-sm text-muted">{{ t.proofDots }}</figcaption>
  </figure>
</template>
