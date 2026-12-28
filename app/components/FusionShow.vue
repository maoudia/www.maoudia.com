<script setup lang="ts">
// The show behind the Fusion button. The page itself is scanned, comes apart, and builds the person and the agents as one.
import type { Symbiosis } from '~/scenes/symbiosis'

const { t, to } = useSite()
const { still } = useLook()
const show = useState('show', () => false)
const texts = computed(() => t.value.show)
const dialog = useTemplateRef('dialog')
const canvas = useTemplateRef('canvas')
/** The scene has its own clock: it runs faster than the real one, so that the show takes less than seven seconds. */
const END = 12.6
const PACE = 1.9
const time = ref(0)
const blocks = ref<DOMRect[]>([])
const plain = ref(false)
const done = computed(() => time.value >= END)
const lit = computed(() => Math.floor((time.value - 6.4) / 0.55))
/** When each sentence after the first one starts, on the clock of the scene. */
const LINES_AT = [1.2, 5, 8.8]
const said = computed(() => LINES_AT.filter((start) => time.value >= start).length)
/** Where each step is on the ring, in degrees from the top. */
const spot = (i: number) => {
  const angle = (i / texts.value.steps.length - 0.25) * 2 * Math.PI
  return { left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%` }
}
let scene: Symbiosis | undefined
let frame = 0
let start = 0
let gone = false

function tick(now: number) {
  start ||= now - (time.value / PACE) * 1000
  const seconds = ((now - start) / 1000) * PACE
  scene?.draw(seconds)
  time.value = Math.min(END, seconds)
  frame = requestAnimationFrame(tick)
}
function jump(seconds: number) {
  start = performance.now() - (seconds / PACE) * 1000
  time.value = seconds
}
function close() {
  document.documentElement.classList.add('fused')
  dialog.value?.close()
  show.value = false
}
const size = () => scene?.size()
/** The parts of the page that are on the screen: the scan finds them, and the scene builds with them. */
const visibleParts = () =>
  [...document.querySelectorAll('#main .pane, #main h1, #main h2, #main img, header .dock-bar')]
    .map((one) => one.getBoundingClientRect())
    .filter((box) => box.width > 60 && box.height > 24 && box.bottom > 0 && box.top < innerHeight)
    .slice(0, 14)

onMounted(async () => {
  dialog.value!.showModal()
  const seen = visibleParts()
  blocks.value = seen
  if (still()) time.value = END
  else frame = requestAnimationFrame(tick)
  // The 3D can fail in many ways: no graphics card, a file that a new version replaced, a context the browser took back. The photo does not need it.
  canvas.value!.addEventListener('webglcontextlost', () => {
    plain.value = true
  })
  scene = await import('~/scenes/symbiosis')
    .then(({ createSymbiosis }) => (gone ? undefined : createSymbiosis(canvas.value!, seen)))
    .catch(() => undefined)
  if (gone) {
    scene?.destroy()
    return
  }
  if (!scene) {
    plain.value = true
    return
  }
  addEventListener('resize', size)
  if (still()) scene.draw(END + 2)
  else if (time.value > 1.3 && !done.value) jump(1.3)
})
onBeforeUnmount(() => {
  gone = true
  cancelAnimationFrame(frame)
  removeEventListener('resize', size)
  scene?.destroy()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="show"
    :class="[done && 'done', time > 1.2 && 'dark']"
    :aria-label="texts.title"
    @cancel.prevent="close"
  >
    <div class="scan" aria-hidden="true" />
    <svg class="blocks" aria-hidden="true">
      <g v-for="(box, i) in blocks" :key="i" :style="{ '--late': `${Math.max(0, box.y) / 1400}s` }">
        <rect :x="box.x" :y="box.y" :width="box.width" :height="box.height" rx="18" />
      </g>
    </svg>
    <canvas ref="canvas" aria-hidden="true" />
    <PortraitRing
      class="hud"
      aria-hidden="true"
      :filled="Math.max(0, Math.min(100, ((time - 6.4) / 3.6) * 100))"
      :seen="plain || time > END - 1.6"
    >
      <span
        v-for="(step, i) in texts.steps"
        :key="step"
        class="step"
        :class="[lit >= i && 'lit', i % 2 && 'agent']"
        :style="spot(i)"
        >{{ step }}</span
      >
    </PortraitRing>
    <div class="words" aria-live="polite">
      <template v-if="done">
        <h2 class="display">{{ texts.end }}</h2>
        <p>{{ texts.endText }}</p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <UButton
            :to="to('hello/')"
            :label="t.contact"
            color="secondary"
            size="xl"
            trailing-icon="i-lucide-arrow-right"
            class="text-(--ui-color-neutral-950)"
            @click="close"
          /><UButton :label="texts.back" color="neutral" variant="ghost" size="xl" class="light" @click="close" />
        </div>
      </template>
      <p v-else :key="said" class="line" :class="!said && 'first'">{{ texts.lines[said] }}</p>
    </div>
    <div class="corner">
      <UButton
        v-if="done"
        :label="texts.again"
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="ghost"
        class="light"
        @click="jump(0)"
      /><UButton
        v-else
        :label="texts.skip"
        icon="i-lucide-skip-forward"
        color="neutral"
        variant="ghost"
        class="light"
        @click="jump(END)"
      /><UButton
        icon="i-lucide-x"
        :aria-label="texts.close"
        color="neutral"
        variant="ghost"
        class="light"
        @click="close"
      />
    </div>
  </dialog>
</template>

<style scoped>
.show {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  color: #eaf1ff;
  background: none;
}
.show::backdrop {
  background: none;
}
/* Behind the scan line, the page becomes a night view of itself. */
.show::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 42%, #0d1a3fd0, #040816f2);
  backdrop-filter: grayscale(0.7) blur(2px);
  animation: reveal 0.7s cubic-bezier(0.4, 0, 0.3, 1) both;
}
.show::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  background: radial-gradient(circle at 50% 42%, #0b1838, #03060f);
  transition: opacity 0.8s;
  z-index: -1;
}
.dark::after {
  opacity: 0.93;
}
@keyframes reveal {
  from {
    clip-path: inset(0 0 100% 0);
  }
  to {
    clip-path: inset(0);
  }
}
.scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 7rem;
  margin-top: -7rem;
  background: linear-gradient(transparent, #4d9bff30 70%, #bfe0ff);
  box-shadow: 0 2px 24px #4d9bff;
  animation: fall 0.7s cubic-bezier(0.4, 0, 0.3, 1) forwards;
}
@keyframes fall {
  from {
    top: 0;
  }
  99% {
    opacity: 1;
  }
  to {
    top: 108%;
    opacity: 0;
  }
}
.blocks {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transition: opacity 0.7s 0.25s;
}
.dark .blocks {
  opacity: 0;
}
rect {
  fill: #4d9bff12;
  stroke: #8cc4ff;
  stroke-width: 1.5;
  stroke-dasharray: 24 14;
  opacity: 0;
  animation: found 0.35s var(--late) forwards;
}
g:nth-child(odd) rect {
  stroke: #ffa566;
  fill: #ff8a3d10;
}
@keyframes found {
  from {
    opacity: 0;
    transform: scale(1.03);
    transform-origin: center;
    transform-box: fill-box;
  }
  to {
    opacity: 1;
  }
}
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hud {
  position: absolute;
  left: 50%;
  top: 42.5%;
  width: min(74vmin, 70dvh);
  translate: -50% -50%;
  opacity: 0;
}
.dark .hud {
  opacity: 1;
}
.step {
  position: absolute;
  padding: 0.4rem 1rem;
  border-radius: 99px;
  translate: -50% -50%;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  color: #b9cdf0;
  background: #0a1430e6;
  box-shadow: inset 0 0 0 1px #8cc4ff60;
  transition:
    background 0.4s,
    color 0.4s,
    scale 0.4s cubic-bezier(0.2, 1.8, 0.4, 1);
}
.lit {
  scale: 1.08;
  color: #1a0d02;
  background: #ff9a55;
  box-shadow: 0 0 1.6rem #ff8a3d90;
}
.lit.agent {
  color: #031026;
  background: #7db8ff;
  box-shadow: 0 0 1.6rem #4d9bff90;
}
.words {
  position: absolute;
  left: 50%;
  bottom: max(4dvh, 1.25rem);
  width: min(44rem, 100vw - 2rem);
  translate: -50% 0;
  text-align: center;
  font-size: 1.0625rem;
  color: #cfdcf5;
}
.words h2 {
  font-size: clamp(1.7rem, 4.2vw, 2.9rem);
  color: #fff;
}
.words h2 + p {
  margin-top: 0.6rem;
}
.line {
  font-size: clamp(1.25rem, 3vw, 1.9rem);
  font-weight: 640;
  letter-spacing: -0.02em;
  color: #fff;
  padding-bottom: 3dvh;
}
.first {
  padding-bottom: 42dvh;
}
.corner {
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: flex;
  gap: 0.25rem;
}
.light {
  color: #eaf1ff !important;
}
.light:hover {
  background: #ffffff1f !important;
}
.done .hud {
  top: 36%;
  scale: 0.82;
}
.hud {
  transition:
    opacity 0.7s,
    top 1.2s cubic-bezier(0.4, 0, 0.2, 1),
    scale 1.2s cubic-bezier(0.4, 0, 0.2, 1);
}
@media (max-width: 639px) {
  .hud {
    width: 78vw;
    top: 40%;
  }
  .done .hud {
    top: 34%;
  }
  .step {
    font-size: 0.75rem;
    padding: 0.3rem 0.7rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .line,
  .words h2,
  .words h2 ~ * {
    animation: up 0.6s cubic-bezier(0.2, 1, 0.4, 1) both;
  }
  .words h2 ~ div {
    animation-delay: 0.15s;
  }
  @keyframes up {
    from {
      opacity: 0;
      transform: translateY(1rem);
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .show::before,
  .scan,
  rect {
    animation: none;
  }
  .scan,
  .blocks {
    display: none;
  }
}
</style>
