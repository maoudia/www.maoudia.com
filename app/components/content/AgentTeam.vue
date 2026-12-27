<script setup lang="ts">
// Agents send changes to production through three safeguards. The visitor switches them off and sees what ships.
// Circles are sound changes, squares are faults. The rates are made up.
const { lang } = useSite()
const d = computed(() => pageText[lang.value].team)
const gates = reactive([true, true, true])
const AT = [0.3, 0.5, 0.7]
const CATCH = [0.6, 0.85, 0.75]
const LANES = 5
const shipped = ref(0)
const broken = ref(0)
const canvas = useTemplateRef('canvas')
const message = computed(() => {
  const off = gates.flatMap((on, i) => on ? [] : [i])
  return off.length === 0 ? d.value.all : off.length === 1 ? d.value.missing[off[0]!]! : off.length === 2 ? d.value.two : d.value.none
})
let cleanup = () => {}

interface Change { x: number, lane: number, bad: boolean, back: boolean, speed: number, passed: number }
onMounted(() => {
  const el = canvas.value!
  const pen = el.getContext('2d')!
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let changes: Change[] = []; let rest = Array.from({ length: LANES }, (_, i) => i * 0.25); let good = 0; let bad = 0
  let width = 0; let height = 0; let frame = 0; let last = 0; let visible = false; let alarm = 0
  let color = { agent: '', person: '', error: '', line: '', ink: '', paper: '' }
  const y = (lane: number) => (lane + 0.5) * height / LANES

  function step(dt: number) {
    alarm = Math.max(0, alarm - dt)
    rest = rest.map((left, lane) => {
      if (left > dt) return left - dt
      changes.push({ x: 0.1, lane, bad: Math.random() < 0.45, back: false, speed: 0.13 + Math.random() * 0.05, passed: 0 })
      return 1 + Math.random() * 0.9
    })
    changes = changes.filter((change) => {
      change.x += change.speed * dt * (change.back ? -1.6 : 1)
      // The agent gets it back, fixes it and sends it again.
      if (change.back && change.x <= 0.1) { change.back = false; change.bad = false; change.passed = 0 }
      while (!change.back && change.passed < 3 && change.x >= AT[change.passed]! - 0.012) {
        const gate = change.passed++
        if (!gates[gate] || !change.bad || Math.random() > CATCH[gate]!) continue
        if (gate === 0) change.bad = false
        else change.back = true
      }
      if (change.x < 0.9) return true
      if (change.bad) { bad++; alarm = 0.5 } else good++
      return false
    })
  }
  function draw() {
    const small = width < 640; const r = small ? 5 : 7
    pen.clearRect(0, 0, width, height)
    pen.lineWidth = 2; pen.strokeStyle = color.line; pen.beginPath()
    for (let lane = 0; lane < LANES; lane++) { pen.moveTo(width * 0.1, y(lane)); pen.lineTo(width * 0.9, y(lane)) }
    pen.stroke()
    AT.forEach((at, i) => {
      const w = small ? 10 : 14
      pen.beginPath(); pen.roundRect(at * width - w / 2, 6, w, height - 12, w / 2)
      if (gates[i]) { pen.fillStyle = i === 2 ? color.person : color.ink; pen.fill() }
      else { pen.fillStyle = color.paper; pen.fill(); pen.setLineDash([4, 6]); pen.stroke(); pen.setLineDash([]) }
    })
    for (const change of changes) {
      const x = change.x * width; const cy = y(change.lane) - (change.back ? r * 1.6 : 0)
      pen.fillStyle = change.bad ? color.error : color.agent; pen.beginPath()
      if (change.bad) pen.rect(x - r, cy - r, r * 2, r * 2); else pen.arc(x, cy, r, 0, 7)
      pen.fill()
    }
    for (let lane = 0; lane < LANES; lane++) {
      const size = Math.min(height / LANES * 0.36, small ? 13 : 20); const x = width * 0.1; const cy = y(lane)
      pen.fillStyle = color.agent; pen.beginPath(); pen.roundRect(x - size, cy - size, size * 2, size * 2, size * 0.7); pen.fill()
      pen.fillStyle = 'white'; pen.beginPath()
      for (const side of [-1, 1]) pen.roundRect(x + side * size * 0.38 - size * 0.13, cy - size * 0.28, size * 0.26, size * 0.56, size * 0.13)
      pen.fill()
    }
    const box = small ? 26 : 44; const x = width * 0.9 + (alarm ? Math.sin(alarm * 60) * 4 : 0)
    pen.fillStyle = color.paper; pen.strokeStyle = alarm ? color.error : color.ink; pen.lineWidth = 3
    pen.beginPath(); pen.roundRect(x - box / 2, 8, box, height - 16, 12); pen.fill(); pen.stroke()
  }
  const show = () => { shipped.value = good; broken.value = bad }
  const reset = () => {
    good = 0; bad = 0
    // Without motion: run a minute at once and show the result.
    if (still) { changes = []; for (let i = 0; i < 1800; i++) step(1 / 30); alarm = 0; draw() }
    show()
  }
  function tick(now: number) {
    step(Math.min(0.05, (now - last) / 1000)); last = now
    draw(); show()
    frame = visible ? requestAnimationFrame(tick) : 0
  }
  function layout() {
    const css = getComputedStyle(el); const get = (name: string) => css.getPropertyValue(name)
    color = { agent: get('--agent'), person: get('--person'), error: get('--ui-error'), line: get('--ui-border-accented'), ink: get('--ui-text-highlighted'), paper: get('--ui-bg') }
    width = el.clientWidth; height = el.clientHeight
    const sharp = Math.min(2, devicePixelRatio); el.width = width * sharp; el.height = height * sharp
    pen.scale(sharp, sharp)
    draw()
  }
  const size = new ResizeObserver(layout); size.observe(el)
  const theme = new MutationObserver(layout); theme.observe(document.documentElement, { attributeFilter: ['class'] })
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible && !frame && !still) { last = performance.now(); frame = requestAnimationFrame(tick) } })
  seen.observe(el)
  const stop = watch(gates, reset)
  for (let i = 0; i < 240; i++) step(1 / 30)
  reset()
  cleanup = () => { stop(); size.disconnect(); theme.disconnect(); seen.disconnect(); cancelAnimationFrame(frame) }
})
onBeforeUnmount(() => cleanup())
</script>

<template>
  <figure class="not-prose well r-pane my-8 py-5 sm:py-7">
    <canvas ref="canvas" class="block h-48 w-full sm:h-64" role="img" :aria-label="d.alt" />
    <div class="mt-5 grid grid-cols-3 gap-y-5 text-center max-sm:px-[20%] sm:grid-cols-5">
      <div class="px-3 max-sm:hidden"><p class="font-medium text-highlighted">{{ d.agents }}</p><p class="text-sm text-muted">{{ d.agentsText }}</p></div>
      <label v-for="(gate, i) in d.gates" :key="gate.name" class="flex cursor-pointer flex-col items-center gap-1.5 px-1">
        <USwitch v-model="gates[i]" :color="i === 2 ? 'secondary' : 'neutral'" :aria-label="gate.name" />
        <span class="font-medium text-highlighted max-sm:text-xs">{{ gate.name }}</span>
        <span class="text-sm text-muted max-sm:hidden">{{ gate.text }}</span>
      </label>
      <div class="max-sm:col-span-3 max-sm:-mx-14 max-sm:flex max-sm:items-baseline max-sm:justify-center max-sm:gap-4">
        <p class="font-medium text-highlighted">{{ d.production }}</p>
        <p class="text-sm tabular-nums text-muted">{{ shipped }} {{ d.shipped }}</p>
        <p class="text-sm tabular-nums" :class="broken ? 'font-medium text-error' : 'text-muted'">{{ broken }} {{ d.broken }}</p>
      </div>
    </div>
    <figcaption class="mt-6 border-t border-default px-5 pt-5 sm:px-8">
      <p class="font-medium text-highlighted" aria-live="polite">{{ message }}</p>
      <p class="mt-1 text-sm text-muted">{{ d.note }}</p>
    </figcaption>
  </figure>
</template>
