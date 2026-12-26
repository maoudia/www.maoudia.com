<script setup lang="ts">
import type { Face, Mood } from '~/utils/face'

// The assistant of the visit. It answers questions and shows the way, on the device: nothing leaves the browser.
const { lang, t, to } = useSite()
const { look, night, still } = useLook()
const route = useRoute()
const tour = useState('tour', () => false), hidden = useState('guide-hidden', () => false), away = useState('guide-away', () => false)
const d = computed(() => t.value.guide)
const open = ref(false), tip = ref(''), solid = ref(false)
const mood = ref<Mood>('idle')
const root = useTemplateRef('root'), face = useTemplateRef('face'), canvas = useTemplateRef('canvas')
let body: Face | undefined, gone = false, coming = false
/** The body in 3D comes after the page, and only on a machine that draws it well. A phone waits until it is asked. */
async function wake() {
  if (body || coming || still() || !canvas.value) return
  coming = true; const made = await createFace(canvas.value).catch(() => undefined); coming = false
  if (gone) { made?.destroy(); return }
  if (!made) return
  body = made; body.dress(night.value); body.run(!document.hidden); solid.value = true; body.act(tip.value ? 'wave' : mood.value)
}
const seen = () => body?.run(!document.hidden)
let timers: ReturnType<typeof setTimeout>[] = [], raf = 0

/** One remark per page and per visit. */
function remark() {
  timers.forEach(clearTimeout); timers = []; tip.value = ''
  const slug = route.path.replace(/^\/fr(?=\/)/, '').split('/')[1] ?? '', text = slug ? d.value.tips[slug] : d.value.hello
  let seen: string[] = []
  try { seen = JSON.parse(sessionStorage.getItem('guide') ?? '[]') } catch { /* Storage can be off. */ }
  // On a phone the remark would cover what a person is reading.
  if (!text || seen.includes(slug) || open.value || innerWidth < 640) return
  timers.push(setTimeout(() => {
    if (open.value || tour.value) return
    tip.value = text
    try { sessionStorage.setItem('guide', JSON.stringify([...seen, slug])) } catch { /* Storage can be off. */ }
    timers.push(setTimeout(() => { tip.value = '' }, 8000))
  }, 3500))
}
function toggle() { open.value = !open.value; tip.value = ''; if (open.value) { wake(); body?.act('wave') } else body?.wink() }
function hide() { open.value = false; tip.value = ''; hidden.value = true; try { localStorage.setItem('guide', 'off') } catch { /* Storage can be off. */ } }
function visit() { open.value = false; tour.value = true }
const watchPointer = (event: PointerEvent) => {
  if (raf || still() || !face.value) return
  raf = requestAnimationFrame(() => {
    raf = 0; const box = face.value?.getBoundingClientRect(); if (!box) return
    const x = event.clientX - box.x - box.width / 2, y = event.clientY - box.y - box.height / 2, far = Math.hypot(x, y) || 1, reach = Math.min(1, far / 160)
    body?.watch(x / far * reach, -y / far * reach)
  })
}
const keys = (event: KeyboardEvent) => { if (event.key === 'Escape' && open.value) { open.value = false; face.value?.focus() } }
const outside = (event: PointerEvent) => { if (open.value && !root.value?.contains(event.target as Node)) open.value = false }
watch(mood, (value) => body?.act(value)); watch(tip, (value) => { if (value) { body?.act('wave'); body?.say(value) } }); watch(look, () => body?.dress(night.value))
watch(() => route.path, () => { open.value = false; remark() })
onMounted(() => { try { hidden.value = localStorage.getItem('guide') === 'off' } catch { /* Storage can be off. */ } if (!hidden.value) { remark(); if (matchMedia('(min-width: 1024px) and (pointer: fine)').matches) ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(() => setTimeout(wake, 1500)) }; document.addEventListener('visibilitychange', seen); addEventListener('pointermove', watchPointer, { passive: true }); addEventListener('keydown', keys); addEventListener('pointerdown', outside) })
onBeforeUnmount(() => { gone = true; body?.destroy(); document.removeEventListener('visibilitychange', seen); timers.forEach(clearTimeout); cancelAnimationFrame(raf); removeEventListener('pointermove', watchPointer); removeEventListener('keydown', keys); removeEventListener('pointerdown', outside) })
</script>

<template>
  <aside v-if="!hidden && !tour" v-show="!away" ref="root" class="guide no-print" :class="/\/hello\//.test(route.path) && 'max-lg:hidden'" :aria-label="d.name">
    <Transition name="pop">
      <div v-if="open" id="guide-panel" class="pane pane-thick r-pane panel">
        <LazyGuidePanel @mood="mood = $event" @say="body?.say($event)" @hush="body?.hush()" @visit="visit" @hide="hide" />
      </div>
      <p v-else-if="tip" class="pane pane-thick r-pane tip" role="status">{{ tip }}</p>
    </Transition>
    <button ref="face" type="button" class="face" :class="solid && 'solid'" :aria-label="open ? d.close : d.open" :aria-expanded="open" aria-controls="guide-panel" @click="toggle">
      <img src="/images/brand/avatar-small.webp" alt="" width="240" height="269"><canvas ref="canvas" aria-hidden="true" />
    </button>
  </aside>
</template>

<style scoped>
.guide { position: fixed; right: max(1rem, env(safe-area-inset-right)); bottom: max(1rem, env(safe-area-inset-bottom)); z-index: 45; display: flex; flex-direction: column; align-items: flex-end; gap: 0.6rem; pointer-events: none; view-transition-name: guide; }
.guide > * { pointer-events: auto; }
/* Text can be under it: no see-through here. */
.panel, .tip { --bg: var(--ui-bg); }
.face { position: relative; width: 7.5rem; aspect-ratio: 25 / 28; cursor: pointer; border-radius: 2.5rem; transform-origin: 50% 90%; transition: transform 0.3s cubic-bezier(0.2, 1.6, 0.4, 1); }
.face img, .face canvas { position: absolute; inset: 0; width: 100%; height: 100%; } .face canvas, .solid img { visibility: hidden; } .solid canvas { visibility: visible; }
.face:hover { transform: scale(1.06); }
.face:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 5px; }
.panel { width: min(24rem, calc(100vw - 2rem)); max-height: calc(100svh - 11rem); overflow-y: auto; padding: 1.25rem; }
.tip { max-width: 16rem; padding: 0.8rem 1.1rem; font-size: 0.95rem; font-weight: 550; color: var(--ui-text-highlighted); }
.pop-enter-active, .pop-leave-active { transition: opacity 0.2s, transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1); transform-origin: bottom right; }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: scale(0.8) translateY(1rem); }
/* Above the bar of pages. */
@media (max-width: 1023px) { .guide { bottom: calc(5rem + env(safe-area-inset-bottom)); gap: 0.25rem; } .face { width: 4.5rem; } .panel { max-height: calc(100svh - 16rem); } }
@media (prefers-reduced-motion: no-preference) { .face:not(.solid) img { animation: bob 2.4s ease-in-out infinite alternate; } @keyframes bob { to { transform: translateY(-5px); } } }
</style>
