<script setup lang="ts">
// The missing page: night, a big 404, the portrait in the zero, and Symbiose with a torch. The light follows the pointer and shows what is hidden.
import type { Face } from '~/scenes/face'

const { t, to } = useSite()
const { still } = useLook()
const words = computed(() => t.value.lost)
const root = useTemplateRef('root')
const host = useTemplateRef('host')
const spots = [
  [9, 22],
  [30, 12],
  [66, 13],
  [84, 30],
  [73, 82],
]
const said = ref(-1)
let face: Face | undefined
function meet(one: Face) {
  face = one
}
let frame = 0
let x = 0
let y = 0
let aim: { x: number; y: number } | undefined
let left = 0
function shine() {
  const box = root.value!.getBoundingClientRect()
  const from = host.value!.getBoundingClientRect()
  const fx = from.x - box.x + from.width * 0.86
  const fy = from.y - box.y + from.height * 0.6
  for (const [name, value] of Object.entries({
    x: `${x}px`,
    y: `${y}px`,
    fx: `${fx}px`,
    fy: `${fy}px`,
    far: `${Math.hypot(x - fx, y - fy)}px`,
    turn: `${Math.atan2(y - fy, x - fx)}rad`,
  }))
    root.value!.style.setProperty(`--${name}`, value)
}
/** Alone, Symbiose searches slowly. A pointer takes the torch, and gives it back when it leaves. */
function tick(now: number) {
  const { clientWidth: w, clientHeight: h } = root.value!
  const time = now / 1000
  const goal = aim ?? { x: w * (0.5 + 0.38 * Math.sin(time * 0.45)), y: h * (0.36 + 0.2 * Math.sin(time * 0.8)) }
  x += (goal.x - x) * 0.12
  y += (goal.y - y) * 0.12
  shine()
  if (!aim) face?.watch((x / w) * 2 - 0.6, 0.6 - y / h)
  frame = requestAnimationFrame(tick)
}
function take(event: PointerEvent) {
  clearTimeout(left)
  const box = root.value!.getBoundingClientRect()
  aim = { x: event.clientX - box.x, y: event.clientY - box.y }
  if (still()) {
    ;({ x, y } = aim)
    shine()
  }
}
function leave() {
  left = window.setTimeout(() => {
    aim = undefined
  }, 900)
}
function poke() {
  said.value = (said.value + 1) % words.value.pokes.length
  face?.hush()
  face?.say(words.value.pokes[said.value]!)
}
onMounted(() => {
  x = root.value!.clientWidth * 0.62
  y = root.value!.clientHeight * 0.36
  shine()
  if (!still()) frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(left)
})
</script>

<template>
  <div ref="root" class="lost r-pane" @pointermove="take" @pointerdown="take" @pointerleave="leave">
    <div class="ground" aria-hidden="true" />
    <div class="code dim" aria-hidden="true"><b>4</b><i /><b>4</b></div>
    <div class="beam" aria-hidden="true" />
    <div class="bright" aria-hidden="true">
      <div class="code"><b>4</b><i /><b>4</b></div>
      <span
        v-for="(thing, i) in words.hidden"
        :key="thing"
        :style="{ left: `${spots[i]![0]}%`, top: `${spots[i]![1]}%` }"
        >{{ thing }}</span
      >
    </div>
    <div class="code zero">
      <b /><NuxtLink :to="to('hello/')" :aria-label="words.me"><PortraitRing /></NuxtLink><b />
    </div>
    <div ref="host" class="host"><Avatar3d :label="words.face" @press="poke" @ready="meet" /></div>
    <p class="says" aria-live="polite">{{ said < 0 ? words.torch : words.pokes[said] }}</p>
  </div>
</template>

<style scoped>
.lost {
  --size: min(23rem, 27vw, 46svh);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  height: clamp(23rem, 56svh, 38rem);
  background: linear-gradient(#050a1f, #131d45 70%, #3d2648);
  touch-action: pan-y;
}
.ground {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: -34%;
  height: 55%;
  border-radius: 50%;
  background: radial-gradient(60% 60% at 50% 0, #39406c, #171d3f);
}
.code {
  position: absolute;
  left: 50%;
  top: 42%;
  translate: -50% -50%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--size) * 0.06);
}
.code b {
  width: calc(var(--size) * 0.72);
  text-align: center;
  font: 800 calc(var(--size) * 1.2)/1 var(--font-sans);
  letter-spacing: -0.05em;
}
.code i,
.code a {
  width: var(--size);
}
.dim b {
  color: #22305f;
}
.bright {
  position: absolute;
  inset: 0;
  mask-image: radial-gradient(circle at var(--x, 62%) var(--y, 36%), #000 5rem, transparent 11rem);
}
.bright b:first-child {
  color: #ff9a55;
}
.bright b:last-child {
  color: #7db8ff;
}
.bright span {
  position: absolute;
  padding: 0.3rem 0.8rem;
  border-radius: 99px;
  font: 600 0.875rem var(--font-mono);
  white-space: nowrap;
  color: #ffe9d2;
  background: #ffffff1c;
  translate: -50% 0;
}
/* The light leaves the hand of Symbiose. */
.beam {
  position: absolute;
  left: var(--fx, 20%);
  top: var(--fy, 80%);
  width: var(--far, 0);
  height: 16rem;
  margin-top: -8rem;
  transform-origin: 0 50%;
  rotate: var(--turn, 0rad);
  clip-path: polygon(0 48.5%, 100% 0, 100% 100%, 0 51.5%);
  background: linear-gradient(90deg, #ffe9bf66, #ffe9bf14);
}
.bright::before {
  content: '';
  position: absolute;
  left: var(--x, 62%);
  top: var(--y, 36%);
  width: 24rem;
  height: 24rem;
  margin: -12rem;
  border-radius: 50%;
  background: radial-gradient(circle, #ffe9bf4d 30%, transparent 70%);
}
.zero {
  pointer-events: none;
}
.zero a {
  position: relative;
  display: block;
  border-radius: 50%;
  pointer-events: auto;
  background: radial-gradient(circle, #1b2c63 40%, #0b1838 70%);
  transition: scale 0.4s cubic-bezier(0.2, 1.6, 0.4, 1);
}
.zero a:hover {
  scale: 1.03;
}
.zero a:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 6px;
}
.host {
  position: absolute;
  left: max(1rem, 8%);
  bottom: 0.75rem;
  width: clamp(7rem, 17vw, 13.5rem);
}
.host :deep(.avatar) {
  width: 100%;
}
.says {
  position: absolute;
  left: calc(max(1rem, 8%) + clamp(7rem, 17vw, 13.5rem) + 0.75rem);
  bottom: 1.25rem;
  max-width: min(24rem, 100% - 11rem);
  padding: 0.7rem 1.1rem;
  border-radius: 1.3rem 1.3rem 1.3rem 0.3rem;
  font-weight: 550;
  color: #0b1024;
  background: #fff;
}
@media (max-width: 639px) {
  .lost {
    --size: 34vw;
    height: 25rem;
  }
  .code {
    top: 36%;
  }
  .says {
    font-size: 0.875rem;
    bottom: 1.5rem;
  }
  .bright span {
    font-size: 0.75rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .zero a {
    transition: none;
  }
}
</style>
