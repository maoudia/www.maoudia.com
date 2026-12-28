<script setup lang="ts">
// Agents send changes to production through three safeguards. The visitor switches them off and sees what ships.
const { lang } = useSite()
const texts = computed(() => pageText[lang.value].team)
const id = useId()
const gates = reactive([true, true, true])
const shipped = ref(0)
const broken = ref(0)
const road = useTemplateRef('road')
const message = computed(() => {
  const off = gates.flatMap((on, i) => (on ? [] : [i]))
  if (off.length === 1) return texts.value.missing[off[0]!]!
  return [texts.value.all, '', texts.value.two, texts.value.none][off.length]!
})
let cleanup = () => {}

onMounted(() => {
  const { canvas, layout, draw } = road.value!
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const { line, step, recount } = createDeliveries(gates)
  let frame = 0
  let last = 0
  let visible = false

  const redraw = () => draw(line, gates)
  function show() {
    shipped.value = line.sound
    broken.value = line.broken
  }
  function run(steps: number) {
    for (let i = 0; i < steps; i++) step(1 / 30)
  }
  function reset() {
    recount()
    // Without motion: run a minute at once and show the result.
    if (still) {
      line.changes = []
      run(1800)
      line.alarm = 0
      redraw()
    }
    show()
  }
  function tick(now: number) {
    step(Math.min(0.05, (now - last) / 1000))
    last = now
    redraw()
    show()
    frame = visible ? requestAnimationFrame(tick) : 0
  }
  function resize() {
    layout()
    redraw()
  }
  layout()
  const size = new ResizeObserver(resize)
  size.observe(canvas!)
  const theme = new MutationObserver(resize)
  theme.observe(document.documentElement, { attributeFilter: ['class'] })
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (!visible || frame || still) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  })
  seen.observe(canvas!)
  const stop = watch(gates, reset)
  run(240)
  reset()
  cleanup = () => {
    stop()
    size.disconnect()
    theme.disconnect()
    seen.disconnect()
    cancelAnimationFrame(frame)
  }
})
onBeforeUnmount(() => cleanup())
</script>

<template>
  <figure class="not-prose well r-pane my-8 py-5 sm:py-7">
    <TeamRoad ref="road" class="block h-48 w-full sm:h-64" :label="texts.alt" />
    <div class="mt-5 grid grid-cols-3 gap-y-5 text-center max-sm:px-[20%] sm:grid-cols-5">
      <div class="px-3 max-sm:hidden">
        <p class="font-medium text-highlighted">{{ texts.agents }}</p>
        <p class="text-sm text-muted">{{ texts.agentsText }}</p>
      </div>
      <label
        v-for="(gate, i) in texts.gates"
        :key="gate.name"
        :for="`${id}${i}`"
        class="flex cursor-pointer flex-col items-center gap-1.5 px-1"
      >
        <USwitch
          :id="`${id}${i}`"
          v-model="gates[i]"
          :color="i === 2 ? 'secondary' : 'neutral'"
          :aria-label="gate.name"
        />
        <span class="font-medium text-highlighted max-sm:text-xs">{{ gate.name }}</span>
        <span class="text-sm text-muted max-sm:hidden">{{ gate.text }}</span>
      </label>
      <div class="max-sm:col-span-3 max-sm:-mx-14 max-sm:flex max-sm:items-baseline max-sm:justify-center max-sm:gap-4">
        <p class="font-medium text-highlighted">{{ texts.production }}</p>
        <p class="text-sm tabular-nums text-muted">{{ shipped }} {{ texts.shipped }}</p>
        <p class="text-sm tabular-nums" :class="broken ? 'font-medium text-error' : 'text-muted'">
          {{ broken }} {{ texts.broken }}
        </p>
      </div>
    </div>
    <figcaption class="mt-6 border-t border-default px-5 pt-5 sm:px-8">
      <p class="font-medium text-highlighted" aria-live="polite">{{ message }}</p>
      <p class="mt-1 text-sm text-muted">{{ texts.note }}</p>
    </figcaption>
  </figure>
</template>
