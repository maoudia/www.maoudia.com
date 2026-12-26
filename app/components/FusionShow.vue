<script setup lang="ts">
// The show behind the Fusion button. The page itself is scanned, comes apart, and builds the person and the agents as one.
import type { Symbiosis } from '~/utils/symbiosis'

const { t, to } = useSite()
const { still } = useLook()
const show = useState('show', () => false)
const d = computed(() => t.value.show)
const dialog = useTemplateRef('dialog'), canvas = useTemplateRef('canvas')
/** The scene has its own clock: it runs faster than the real one, so that the show takes less than seven seconds. */
const END = 12.6, PACE = 1.9, time = ref(0), blocks = ref<{ x: number, y: number, w: number, h: number }[]>([]), plain = ref(false)
const done = computed(() => time.value >= END), lit = computed(() => Math.floor((time.value - 6.4) / 0.55)), said = computed(() => time.value < 1.2 ? 0 : time.value < 5 ? 1 : time.value < 8.8 ? 2 : 3)
/** Where each step is on the ring, in degrees from the top. */
const spot = (i: number) => { const a = (i / d.value.steps.length - 0.25) * 2 * Math.PI; return { left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` } }
let scene: Symbiosis | undefined, frame = 0, start = 0, gone = false

function tick(now: number) {
  start ||= now - time.value / PACE * 1000
  const seconds = (now - start) / 1000 * PACE; scene?.draw(seconds); time.value = Math.min(END, seconds)
  frame = requestAnimationFrame(tick)
}
function jump(seconds: number) { start = performance.now() - seconds / PACE * 1000; time.value = seconds }
function close() { document.documentElement.classList.add('fused'); dialog.value?.close(); show.value = false }
const size = () => scene?.size()
onMounted(async () => {
  dialog.value!.showModal()
  const seen = [...document.querySelectorAll('#main .pane, #main h1, #main h2, #main img, header .dock-bar')].map((one) => one.getBoundingClientRect()).filter((box) => box.width > 60 && box.height > 24 && box.bottom > 0 && box.top < innerHeight).slice(0, 14)
  blocks.value = seen.map((box) => ({ x: box.x, y: box.y, w: box.width, h: box.height }))
  if (still()) time.value = END
  else frame = requestAnimationFrame(tick)
  // The 3D can fail in many ways: no graphics card, a file that a new version replaced, a context the browser took back. The photo does not need it.
  canvas.value!.addEventListener('webglcontextlost', () => { plain.value = true })
  scene = await import('~/utils/symbiosis').then(({ createSymbiosis }) => gone ? undefined : createSymbiosis(canvas.value!, seen)).catch(() => undefined)
  if (gone) { scene?.destroy(); return }
  if (!scene) { plain.value = true; return }
  addEventListener('resize', size)
  if (still()) scene.draw(END + 2)
  else if (time.value > 1.3 && !done.value) jump(1.3)
})
onBeforeUnmount(() => { gone = true; cancelAnimationFrame(frame); removeEventListener('resize', size); scene?.destroy() })
</script>

<template>
  <dialog ref="dialog" class="show" :class="[done && 'done', time > 1.2 && 'dark']" :aria-label="d.title" @cancel.prevent="close">
    <div class="scan" aria-hidden="true" />
    <svg class="blocks" aria-hidden="true"><g v-for="(box, i) in blocks" :key="i" :style="{ '--late': `${Math.max(0, box.y) / 1400}s` }"><rect :x="box.x" :y="box.y" :width="box.w" :height="box.h" rx="18" /></g></svg>
    <canvas ref="canvas" aria-hidden="true" />
    <div class="hud" aria-hidden="true">
      <div class="photo" :class="(plain || time > END - 1.6) && 'seen'"><img src="/images/moncef-bust.webp" alt=""></div>
      <svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="196" class="ticks" /><circle cx="200" cy="200" r="184" class="arc" /><circle cx="200" cy="200" r="172" class="arc back" /><circle cx="200" cy="200" r="196" class="loop" pathLength="100" :style="{ strokeDashoffset: 100 - Math.max(0, Math.min(100, (time - 6.4) / 3.6 * 100)) }" /></svg>
      <span v-for="(step, i) in d.steps" :key="step" class="step" :class="[lit >= i && 'lit', i % 2 && 'agent']" :style="spot(i)">{{ step }}</span>
    </div>
    <div class="words" aria-live="polite">
      <template v-if="done">
        <h2 class="display">{{ d.end }}</h2><p>{{ d.endText }}</p>
        <div class="mt-6 flex flex-wrap justify-center gap-3"><UButton :to="to('hello/')" :label="t.contact" color="secondary" size="xl" trailing-icon="i-lucide-arrow-right" class="text-(--ui-color-neutral-950)" @click="close" /><UButton :label="d.back" color="neutral" variant="ghost" size="xl" class="light" @click="close" /></div>
      </template>
      <p v-else :key="said" class="line" :class="!said && 'first'">{{ d.lines[said] }}</p>
    </div>
    <div class="corner"><UButton v-if="done" :label="d.again" icon="i-lucide-rotate-ccw" color="neutral" variant="ghost" class="light" @click="jump(0)" /><UButton v-else :label="d.skip" icon="i-lucide-skip-forward" color="neutral" variant="ghost" class="light" @click="jump(END)" /><UButton icon="i-lucide-x" :aria-label="d.close" color="neutral" variant="ghost" class="light" @click="close" /></div>
  </dialog>
</template>

<style scoped>
.show { position: fixed; inset: 0; width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; color: #eaf1ff; background: none; }
.show::backdrop { background: none; }
/* Behind the scan line, the page becomes a night view of itself. */
.show::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 42%, #0d1a3fd0, #040816f2); backdrop-filter: grayscale(0.7) blur(2px); animation: reveal 0.7s cubic-bezier(0.4, 0, 0.3, 1) both; }
.show::after { content: ''; position: absolute; inset: 0; opacity: 0; background: radial-gradient(circle at 50% 42%, #0b1838, #03060f); transition: opacity 0.8s; z-index: -1; } .dark::after { opacity: 0.93; }
@keyframes reveal { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
.scan { position: absolute; left: 0; right: 0; height: 7rem; margin-top: -7rem; background: linear-gradient(transparent, #4d9bff30 70%, #bfe0ff); box-shadow: 0 2px 24px #4d9bff; animation: fall 0.7s cubic-bezier(0.4, 0, 0.3, 1) forwards; } @keyframes fall { from { top: 0; } 99% { opacity: 1; } to { top: 108%; opacity: 0; } }
.blocks { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity 0.7s 0.25s; } .dark .blocks { opacity: 0; }
rect { fill: #4d9bff12; stroke: #8cc4ff; stroke-width: 1.5; stroke-dasharray: 24 14; opacity: 0; animation: found 0.35s var(--late) forwards; } g:nth-child(odd) rect { stroke: #ffa566; fill: #ff8a3d10; } @keyframes found { from { opacity: 0; transform: scale(1.03); transform-origin: center; transform-box: fill-box; } to { opacity: 1; } }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.photo { position: absolute; inset: 5%; overflow: hidden; border-radius: 50%; opacity: 0; scale: 0.96; transition: opacity 0.7s, scale 0.7s; } .photo.seen { opacity: 1; scale: 1; } .photo img { position: absolute; bottom: 0; left: 50%; height: 92%; max-width: none; translate: -50% 0; }
.hud { position: absolute; left: 50%; top: 42.5%; width: min(74vmin, 70dvh); aspect-ratio: 1; translate: -50% -50%; opacity: 0; } .dark .hud { opacity: 1; }
.hud svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } circle { fill: none; transform-origin: center; }
.ticks { stroke: #8cc4ff70; stroke-width: 6; stroke-dasharray: 1 9.26; animation: turn 60s linear infinite; }
.arc { stroke: #4d9bff80; stroke-width: 1.5; stroke-dasharray: 180 60 40 300; animation: turn 18s linear infinite; } .back { stroke: #ff8a3d90; stroke-dasharray: 90 240 210 80; animation-direction: reverse; animation-duration: 13s; }
.loop { stroke: #ff8a3d; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 100; rotate: -90deg; filter: drop-shadow(0 0 6px #ff8a3d); }
@keyframes turn { to { transform: rotate(360deg); } }
.step { position: absolute; padding: 0.4rem 1rem; border-radius: 99px; translate: -50% -50%; font-size: 0.875rem; font-weight: 600; white-space: nowrap; color: #b9cdf0; background: #0a1430e6; box-shadow: inset 0 0 0 1px #8cc4ff60; transition: background 0.4s, color 0.4s, scale 0.4s cubic-bezier(0.2, 1.8, 0.4, 1); }
.lit { scale: 1.08; color: #1a0d02; background: #ff9a55; box-shadow: 0 0 1.6rem #ff8a3d90; } .lit.agent { color: #031026; background: #7db8ff; box-shadow: 0 0 1.6rem #4d9bff90; }
.words { position: absolute; left: 50%; bottom: max(4dvh, 1.25rem); width: min(44rem, 100vw - 2rem); translate: -50% 0; text-align: center; font-size: 1.0625rem; color: #cfdcf5; }
.words h2 { font-size: clamp(1.7rem, 4.2vw, 2.9rem); color: #fff; } .words h2 + p { margin-top: 0.6rem; } .line { font-size: clamp(1.25rem, 3vw, 1.9rem); font-weight: 640; letter-spacing: -0.02em; color: #fff; padding-bottom: 3dvh; }
.first { padding-bottom: 42dvh; }
.corner { position: absolute; top: 1rem; right: 1rem; display: flex; gap: 0.25rem; }
.light { color: #eaf1ff !important; } .light:hover { background: #ffffff1f !important; }
.done .hud { top: 36%; scale: 0.82; } .hud { transition: opacity 0.7s, top 1.2s cubic-bezier(0.4, 0, 0.2, 1), scale 1.2s cubic-bezier(0.4, 0, 0.2, 1); }
@media (max-width: 639px) { .hud { width: 78vw; top: 40%; } .done .hud { top: 34%; } .step { font-size: 0.75rem; padding: 0.3rem 0.7rem; } }
@media (prefers-reduced-motion: no-preference) { .line, .words h2, .words h2 ~ * { animation: up 0.6s cubic-bezier(0.2, 1, 0.4, 1) both; } .words h2 ~ div { animation-delay: 0.15s; } @keyframes up { from { opacity: 0; transform: translateY(1rem); } } }
@media (prefers-reduced-motion: reduce) { .show::before, .scan, .ticks, .arc, rect { animation: none; } .scan, .blocks { display: none; } }
</style>
