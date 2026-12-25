<script setup lang="ts">
// A dial over a native range input: the input brings the keyboard and screen readers, the dial brings the hand.
const props = defineProps<{ label: string, min?: number, max: number, step: number, value: string, icon?: string, endless?: boolean }>()
const model = defineModel<number>({ required: true })
const ring = useTemplateRef('ring')
const min = computed(() => props.min ?? 0)
const share = computed(() => (model.value - min.value) / (props.max - min.value))
const angle = computed(() => props.endless ? share.value * 360 : share.value * 280 - 140)
const id = useId()

function turnBy(degrees: number) {
  const next = model.value + degrees / (props.endless ? 360 : 280) * (props.max - min.value)
  const size = props.max - min.value
  model.value = props.endless ? ((next - min.value) % size + size) % size + min.value : Math.min(props.max, Math.max(min.value, next))
}
let last = 0
const point = (event: PointerEvent) => {
  const box = ring.value!.getBoundingClientRect()
  return Math.atan2(event.clientY - box.y - box.height / 2, event.clientX - box.x - box.width / 2) * 180 / Math.PI
}
function grab(event: PointerEvent) {
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  document.getElementById(id)?.focus({ preventScroll: true })
  last = point(event)
}
function drag(event: PointerEvent) {
  if (!(event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) return
  const now = point(event)
  turnBy(((now - last + 540) % 360) - 180)
  last = now
}
// The page keeps scrolling over a dial that nobody touched.
const wheel = (event: WheelEvent) => { if (document.activeElement?.id === id) { event.preventDefault(); turnBy(event.deltaY * -0.25) } }
</script>

<template>
  <div class="dial flex flex-col items-center gap-1.5 select-none" @wheel="wheel">
    <div ref="ring" class="ring-zone" @pointerdown="grab" @pointermove="drag">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <line v-for="n in 29" :key="n" x1="50" y1="3" x2="50" :y2="n % 7 === 1 ? 9 : 7" :transform="`rotate(${endless ? (n - 1) * 360 / 28 : (n - 1) * 10 - 140} 50 50)`" :class="(endless ? Math.abs((n - 1) / 28 - share) < 0.02 : (n - 1) / 28 <= share + 0.001) && 'on'" />
      </svg>
      <div class="cap"><div class="mark" :style="{ transform: `rotate(${angle}deg)` }"><span /></div><UIcon v-if="icon" :name="icon" class="face" /></div>
      <input :id="id" v-model.number="model" type="range" :min="min" :max="max" :step="step" :aria-label="label" :aria-valuetext="value">
    </div>
    <span class="text-xs font-medium text-highlighted">{{ label }}</span>
    <span class="-mt-1 text-xs tabular-nums text-muted">{{ value }}</span>
  </div>
</template>

<style scoped>
.ring-zone { position: relative; width: 5rem; aspect-ratio: 1; cursor: grab; touch-action: none; border-radius: 50%; }
.ring-zone:active { cursor: grabbing; }
svg { position: absolute; inset: 0; }
line { stroke: var(--ui-text-dimmed); stroke-width: 1.6; stroke-linecap: round; opacity: 0.55; }
line.on { stroke: var(--ui-secondary); stroke-width: 2.6; opacity: 1; }
.cap {
  position: absolute; inset: 14%; border-radius: 50%; display: grid; place-items: center;
  background: linear-gradient(var(--sun), color-mix(in oklab, var(--tint) 70%, white), color-mix(in oklab, var(--tint) 88%, var(--shade)));
  box-shadow: inset calc(var(--sx) * -1.5px) calc(var(--sy) * -1.5px) 1px var(--lit), inset 0 0 0 1px color-mix(in oklab, var(--lit) 60%, transparent),
    calc(var(--sx) * -5px) calc(var(--sy) * -7px) 12px color-mix(in oklab, var(--shade) 55%, transparent), calc(var(--sx) * 3px) calc(var(--sy) * 3px) 7px var(--lit);
}
:global(.dark) .cap { background: linear-gradient(var(--sun), color-mix(in oklab, var(--tint) 74%, white), color-mix(in oklab, var(--tint) 92%, black)); }
.mark { position: absolute; inset: 0; }
.mark span { position: absolute; left: 50%; top: 7%; width: 4px; height: 22%; margin-left: -2px; border-radius: 2px; background: var(--ui-secondary); }
.face { width: 1.1rem; height: 1.1rem; color: var(--ui-text-muted); }
input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; pointer-events: none; }
.ring-zone:has(input:focus-visible) { outline: 2px solid var(--ui-primary); outline-offset: 2px; }
</style>
