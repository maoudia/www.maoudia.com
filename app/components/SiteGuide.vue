<script setup lang="ts">
import type { Guide, Mood } from '~/utils/guide-body'

// The little companion of the visit: the avatar of the owner. It searches the site and shows the way. Where the browser
// has its own language model, it also answers, on the device. Nothing leaves the browser.
const { lang, t, to } = useSite()
const { look, night, still } = useLook()
const route = useRoute()
const tour = useState('tour', () => false), hidden = useState('guide-hidden', () => false)
const d = computed(() => t.value.guide)
const open = ref(false), tip = ref(''), happy = ref(false), solid = ref(false)
const mood = ref<Mood>('idle')
const root = useTemplateRef('root'), face = useTemplateRef('face'), canvas = useTemplateRef('canvas')
const eyes = reactive({ x: 0, y: 0 })
let body: Guide | undefined, gone = false
/** The body in 3D comes after the page, and only on a machine that draws it well. A phone waits until it is asked. */
async function wake() {
  if (body || solid.value || still() || !canvas.value) return
  const { createGuide } = await import('~/utils/guide-body')
  if (gone || body || !canvas.value) return
  body = createGuide(canvas.value); if (!body) return
  body.dress(night.value); body.run(!document.hidden); solid.value = true; body.act(tip.value ? 'wave' : mood.value)
}
const seen = () => body?.run(!document.hidden)
let timers: ReturnType<typeof setTimeout>[] = [], raf = 0

/** One remark per page and per visit. */
function remark() {
  timers.forEach(clearTimeout); timers = []; tip.value = ''
  const slug = route.path.replace(/^\/fr(?=\/)/, '').split('/')[1] ?? '', text = slug ? d.value.tips[slug] : d.value.hello
  let seen: string[] = []
  try { seen = JSON.parse(sessionStorage.getItem('guide') ?? '[]') } catch { /* Storage can be off. */ }
  if (!text || seen.includes(slug) || open.value) return
  timers.push(setTimeout(() => {
    if (open.value || tour.value) return
    tip.value = text
    try { sessionStorage.setItem('guide', JSON.stringify([...seen, slug])) } catch { /* Storage can be off. */ }
    timers.push(setTimeout(() => { tip.value = '' }, 8000))
  }, 3500))
}
function toggle() { open.value = !open.value; tip.value = ''; if (open.value) { happy.value = true; wake(); setTimeout(() => { happy.value = false }, 900) } }
function hide() { open.value = false; tip.value = ''; hidden.value = true; try { localStorage.setItem('guide', 'off') } catch { /* Storage can be off. */ } }
function visit() { open.value = false; tour.value = true }
const watchPointer = (event: PointerEvent) => {
  if (raf || still() || !face.value) return
  raf = requestAnimationFrame(() => {
    raf = 0; const box = face.value?.getBoundingClientRect(); if (!box) return
    const x = event.clientX - box.x - box.width / 2, y = event.clientY - box.y - box.height / 2, far = Math.hypot(x, y) || 1, reach = Math.min(1, far / 160)
    eyes.x = x / far * reach * 9; eyes.y = y / far * reach * 9; body?.watch(x / far * reach, y / far * reach)
  })
}
const keys = (event: KeyboardEvent) => { if (event.key === 'Escape' && open.value) { open.value = false; face.value?.focus() } }
const outside = (event: PointerEvent) => { if (open.value && !root.value?.contains(event.target as Node)) open.value = false }
watch(mood, (value) => body?.act(value)); watch(tip, (value) => { if (value) body?.act('wave') }); watch(look, () => body?.dress(night.value))
watch(() => route.path, () => { open.value = false; remark() })
onMounted(() => { try { hidden.value = localStorage.getItem('guide') === 'off' } catch { /* Storage can be off. */ } if (!hidden.value) { remark(); if (matchMedia('(min-width: 1024px) and (pointer: fine)').matches) ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(() => setTimeout(wake, 1500)) }; document.addEventListener('visibilitychange', seen); addEventListener('pointermove', watchPointer, { passive: true }); addEventListener('keydown', keys); addEventListener('pointerdown', outside) })
onBeforeUnmount(() => { gone = true; body?.destroy(); document.removeEventListener('visibilitychange', seen); timers.forEach(clearTimeout); cancelAnimationFrame(raf); removeEventListener('pointermove', watchPointer); removeEventListener('keydown', keys); removeEventListener('pointerdown', outside) })
</script>

<template>
  <aside v-if="!hidden && !tour" ref="root" class="guide no-print" :aria-label="d.name">
    <Transition name="pop">
      <div v-if="open" id="guide-panel" class="pane pane-thick r-pane panel">
        <LazyGuidePanel @mood="mood = $event" @visit="visit" @hide="hide" />
      </div>
      <p v-else-if="tip" class="pane pane-thick r-pane tip" role="status">{{ tip }}</p>
    </Transition>
    <button ref="face" type="button" class="face" :class="solid && 'solid'" :aria-label="open ? d.close : d.open" :aria-expanded="open" aria-controls="guide-panel" @click="toggle">
      <canvas v-show="solid" ref="canvas" width="320" height="360" aria-hidden="true" /><MyHead v-if="!solid" :x="eyes.x" :y="eyes.y" :glad="happy || !!tip" />
    </button>
  </aside>
</template>

<style scoped>
.guide { position: fixed; right: max(1rem, env(safe-area-inset-right)); bottom: max(1rem, env(safe-area-inset-bottom)); z-index: 45; display: flex; flex-direction: column; align-items: flex-end; gap: 0.6rem; pointer-events: none; view-transition-name: guide; }
.guide > * { pointer-events: auto; }
/* Text can be under it: no see-through here. */
.panel, .tip { --bg: var(--ui-bg); }
.face { width: 5rem; cursor: pointer; filter: drop-shadow(0 8px 12px color-mix(in oklab, var(--shade) 45%, transparent)); border-radius: 1.6rem; transform-origin: 50% 90%; transition: transform 0.3s cubic-bezier(0.2, 1.6, 0.4, 1); }
.solid { width: 8rem; margin: 0 -0.75rem -1rem 0; } .face canvas { display: block; width: 100%; aspect-ratio: 8 / 9; }
.face:hover { transform: scale(1.06); }
.face:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 5px; }
.panel { width: min(24rem, calc(100vw - 2rem)); max-height: calc(100svh - 11rem); overflow-y: auto; padding: 1.25rem; }
.tip { max-width: 16rem; padding: 0.8rem 1.1rem; font-size: 0.95rem; font-weight: 550; color: var(--ui-text-highlighted); }
.pop-enter-active, .pop-leave-active { transition: opacity 0.2s, transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1); transform-origin: bottom right; }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: scale(0.8) translateY(1rem); }
@media (max-width: 639px) { .face { width: 3.9rem; } .solid { width: 6rem; } }
@media (prefers-reduced-motion: no-preference) {
  .face :deep(svg.head) { animation: bob 3.6s ease-in-out infinite alternate; }
  @keyframes bob { from { transform: translateY(2px) rotate(-2deg); } to { transform: translateY(-5px) rotate(2deg); } }
}
</style>
