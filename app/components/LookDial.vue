<script setup lang="ts">
// A dial over a native range input: the input brings the keyboard and screen readers, the dial brings the hand.
const props = defineProps<{
  label: string
  min?: number
  max: number
  step: number
  value: string
  icon?: string
  endless?: boolean
  tone?: string
  material?: Look['material']
  /** The dial stops on its steps only, as for a choice among a few. */
  snap?: boolean
}>()
const { look } = useLook()
const model = defineModel<number>({ required: true })
const ring = useTemplateRef('ring')
const min = computed(() => props.min ?? 0)
const share = computed(() => (model.value - min.value) / (props.max - min.value))
const angle = computed(() => (props.endless ? share.value * 360 : share.value * 280 - 140))
const id = useId()

// A dial that stops on steps remembers how far the hand went between two of them.
let raw: number | undefined
function turnBy(degrees: number) {
  const next = (raw ?? model.value) + (degrees / (props.endless ? 360 : 280)) * (props.max - min.value)
  const size = props.max - min.value
  const held = props.endless
    ? ((((next - min.value) % size) + size) % size) + min.value
    : Math.min(props.max, Math.max(min.value, next))
  raw = props.snap ? held : undefined
  model.value = props.snap ? Math.round(held / props.step) * props.step : held
}
const rest = () => (raw = undefined)
let last = 0
const point = (event: PointerEvent) => {
  const box = ring.value!.getBoundingClientRect()
  return (Math.atan2(event.clientY - box.y - box.height / 2, event.clientX - box.x - box.width / 2) * 180) / Math.PI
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
const wheel = (event: WheelEvent) => {
  if (document.activeElement?.id === id) {
    event.preventDefault()
    turnBy(event.deltaY * -0.25)
  }
}
</script>

<template>
  <div
    :data-material="material ?? look.material"
    class="dial flex flex-col items-center gap-1.5 select-none"
    @wheel="wheel"
  >
    <div
      ref="ring"
      class="ring-zone"
      :class="tone === 'rainbow' && 'rainbow'"
      :style="{
        '--at': `${angle}deg`,
        '--from': endless ? '0deg' : '-140deg',
        '--arc': `${share * (endless ? 360 : 280)}deg`,
        ...(tone && tone !== 'rainbow' && { '--tone': tone }),
      }"
      @pointerdown="grab"
      @pointermove="drag"
      @lostpointercapture="rest"
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g :transform="`rotate(${endless ? -90 : 130} 50 50)`">
          <circle
            class="rail"
            cx="50"
            cy="50"
            r="46.5"
            pathLength="360"
            :stroke-dasharray="endless ? undefined : '280 80'"
          />
          <circle
            class="fill"
            cx="50"
            cy="50"
            r="46.5"
            pathLength="360"
            :stroke-dasharray="`${share * (endless ? 360 : 280)} 360`"
          />
        </g>
        <circle
          v-for="n in endless ? 24 : 21"
          :key="n"
          class="led"
          cx="50"
          cy="3.6"
          r="1.7"
          :transform="`rotate(${endless ? (n - 1) * 15 : (n - 1) * 14 - 140} 50 50)`"
          :class="(n - 1) / (endless ? 24 : 20) <= share + 0.001 && 'on'"
        />
      </svg>
      <div class="cap" />
      <div class="mark"><span /></div>
      <div class="bead"><span /></div>
      <UIcon v-if="icon" :name="icon" class="face" />
      <input
        :id="id"
        v-model.number="model"
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :aria-label="label"
        :aria-valuetext="value"
        @blur="rest"
      />
    </div>
    <slot name="label"
      ><span class="text-xs font-medium text-highlighted">{{ label }}</span></slot
    >
    <span class="-mt-1 text-xs tabular-nums text-muted">{{ value }}</span>
  </div>
</template>

<style scoped>
/* The same dial in three materials: a drop of colour under frosted glass, a knob moulded in the wall, a printed gauge. */
.ring-zone {
  --tone: var(--person);
  position: relative;
  display: grid;
  place-items: center;
  width: 5.25rem;
  aspect-ratio: 1;
  cursor: grab;
  touch-action: none;
  border-radius: 50%;
}
.ring-zone:active {
  cursor: grabbing;
}
.rainbow {
  --tone: oklch(0.72 0.17 var(--at));
}
svg {
  position: absolute;
  inset: 0;
  overflow: visible;
}
.rail,
.fill {
  fill: none;
  stroke-linecap: round;
}
.fill {
  stroke: var(--tone);
}
.cap,
.mark,
.bead {
  position: absolute;
  border-radius: 50%;
}
.mark,
.bead {
  inset: 0;
  rotate: var(--at);
}
.mark span,
.bead span {
  position: absolute;
  left: 50%;
  border-radius: 50%;
}
.face {
  position: relative;
  width: 1.15rem;
  height: 1.15rem;
}
input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  pointer-events: none;
}
.ring-zone:has(input:focus-visible) {
  outline: 2px solid var(--ui-primary);
  outline-offset: 4px;
}

/* Glass */
.dial[data-material='glass'] .led {
  display: none;
}
.dial[data-material='glass'] .rail {
  stroke: #fff;
  stroke-width: 2;
  opacity: 0.9;
}
.dial[data-material='glass'] .fill {
  stroke-width: 3.4;
}
.dial[data-material='glass'] .cap {
  inset: 11%;
  border: 2px solid #ffffffe6;
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in oklab, var(--tone) 60%, transparent),
    color-mix(in oklab, var(--tone) 16%, #ffffff66) 62%,
    #ffffff80
  );
  box-shadow:
    inset 0 0 0.7rem #ffffffb0,
    0 0.7rem 1.1rem -0.45rem color-mix(in oklab, var(--tone) 55%, var(--shade));
}
.dial[data-material='glass'] .cap::after {
  content: '';
  position: absolute;
  inset: 5% 16% 56%;
  border-radius: 50%;
  background: linear-gradient(#ffffffd9, #ffffff00);
}
.dial[data-material='glass'] .mark span {
  top: 50%;
  width: 45%;
  height: 45%;
  margin: -22.5% 0 0 -22.5%;
  border-radius: 50% 0 50% 50%;
  rotate: -45deg;
  background: radial-gradient(circle at 40% 60%, color-mix(in oklab, var(--tone) 72%, white), var(--tone) 70%);
  box-shadow: 0 0 0.9rem color-mix(in oklab, var(--tone) 65%, transparent);
}
.dial[data-material='glass'] .bead span {
  top: -2%;
  width: 0.7rem;
  height: 0.7rem;
  margin-left: -0.35rem;
  background: var(--tone);
  box-shadow:
    0 0 0 2px #fff,
    0 2px 5px color-mix(in oklab, var(--tone) 70%, black);
}
.dial[data-material='glass'] .face {
  color: #fff;
  filter: drop-shadow(0 1px 1.5px #0f172a80);
}
.dark .dial[data-material='glass'] .rail {
  opacity: 0.4;
}
.dark .dial[data-material='glass'] .cap {
  border-color: #ffffff8c;
  background: radial-gradient(
    circle,
    color-mix(in oklab, var(--tone) 60%, transparent),
    color-mix(in oklab, var(--tone) 22%, #ffffff1f) 62%,
    #ffffff2e
  );
  box-shadow:
    inset 0 0 0.7rem #ffffff40,
    0 0 1.4rem -0.2rem color-mix(in oklab, var(--tone) 65%, transparent);
}
.dark .dial[data-material='glass'] .cap::after {
  opacity: 0.4;
}

/* Soft */
.dial[data-material='soft'] .rail,
.dial[data-material='soft'] .fill,
.dial[data-material='soft'] .bead {
  display: none;
}
.dial[data-material='soft'] .led {
  display: inline;
  fill: color-mix(in oklab, var(--ground) 72%, var(--shade));
}
.dial[data-material='soft'] .led.on {
  fill: var(--tone);
  filter: drop-shadow(0 0 1.6px var(--tone));
}
.dial[data-material='soft'] .cap::after {
  content: none;
}
.dial[data-material='soft'] .cap {
  inset: 13%;
  border: 0.3rem solid var(--ground);
  background: linear-gradient(
    var(--sun),
    color-mix(in oklab, var(--ground) 80%, white),
    color-mix(in oklab, var(--ground) 84%, var(--shade))
  );
  box-shadow:
    calc(var(--sx) * -5px) calc(var(--sy) * -6px) 11px color-mix(in oklab, var(--shade) 62%, transparent),
    calc(var(--sx) * 5px) calc(var(--sy) * 6px) 10px var(--lit),
    inset 0 0 0 1px color-mix(in oklab, var(--shade) 14%, transparent);
}
.dial[data-material='soft'] .mark span {
  top: 21%;
  width: 0.6rem;
  height: 0.6rem;
  margin: 0 0 0 -0.3rem;
  border-radius: 50%;
  rotate: 0deg;
  background: var(--tone);
  box-shadow:
    inset 0 1.5px 2px #0f172a80,
    0 1px 0 var(--lit);
}
.dial[data-material='soft'] .face {
  filter: none;
  translate: 0 0.15rem;
  color: var(--ui-text-muted);
}
.dark .dial[data-material='soft'] .cap {
  background: linear-gradient(
    var(--sun),
    color-mix(in oklab, var(--ground) 84%, white),
    color-mix(in oklab, var(--ground) 92%, black)
  );
}

/* Matte */
.dial[data-material='matte'] .ring-zone > svg,
.dial[data-material='matte'] .bead {
  display: none;
}
.dial[data-material='matte'] .cap {
  inset: 5%;
  box-shadow: none;
  border: 2px solid var(--ui-text-highlighted);
  background: conic-gradient(from var(--from), var(--tone) var(--arc), var(--ui-bg) 0);
}
.dial[data-material='matte'] .cap::after {
  content: '';
  position: absolute;
  inset: 21%;
  border: 2px solid var(--ui-text-highlighted);
  border-radius: 50%;
  background: var(--ui-bg);
}
.dial[data-material='matte'] .mark span {
  top: 5%;
  width: 3px;
  height: 21%;
  margin: 0 0 0 -1.5px;
  border-radius: 2px;
  rotate: 0deg;
  box-shadow: none;
  background: var(--ui-text-highlighted);
}
.dial[data-material='matte'] .face {
  filter: none;
  color: var(--ui-text-highlighted);
}
</style>
