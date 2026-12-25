<script setup lang="ts">
// The little companion of the visit: the two linked rings, with eyes. Scripted on purpose: it searches the site and shows the way,
// it never makes up an answer, and nothing leaves the browser.
const { lang, t, to } = useSite()
const { still } = useLook()
const route = useRoute()
const tour = useState('tour', () => false), hidden = useState('guide-hidden', () => false)
const d = computed(() => t.value.guide)
const open = ref(false), tip = ref(''), words = ref(''), found = ref<{ url: string, title: string }[]>(), happy = ref(false)
const root = useTemplateRef('root'), face = useTemplateRef('face')
const eyes = reactive({ x: 0, y: 0 })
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
async function search() {
  const query = words.value.trim(); if (!query) return
  const result = await agentTools.find((tool) => tool.name === 'search_site')!.run({ query }).catch(() => []) as { url: string, title: string, lang: string }[]
  found.value = [...result].sort((a, b) => Number(b.lang === lang.value) - Number(a.lang === lang.value)).slice(0, 4).map(({ url, title }) => ({ url: new URL(url).pathname, title }))
}
function toggle() { open.value = !open.value; tip.value = ''; if (open.value) { happy.value = true; setTimeout(() => { happy.value = false }, 900) } }
function hide() { open.value = false; tip.value = ''; hidden.value = true; try { localStorage.setItem('guide', 'off') } catch { /* Storage can be off. */ } }
function visit() { open.value = false; tour.value = true }
const watchPointer = (event: PointerEvent) => {
  if (raf || still() || !face.value) return
  raf = requestAnimationFrame(() => {
    raf = 0; const box = face.value?.getBoundingClientRect(); if (!box) return
    const x = event.clientX - box.x - box.width / 2, y = event.clientY - box.y - box.height / 2, far = Math.hypot(x, y) || 1, reach = Math.min(1, far / 160)
    eyes.x = x / far * reach * 3.4; eyes.y = y / far * reach * 3.4
  })
}
const keys = (event: KeyboardEvent) => { if (event.key === 'Escape' && open.value) { open.value = false; face.value?.focus() } }
const outside = (event: PointerEvent) => { if (open.value && !root.value?.contains(event.target as Node)) open.value = false }
watch(() => route.path, () => { open.value = false; found.value = undefined; words.value = ''; remark() })
onMounted(() => { try { hidden.value = localStorage.getItem('guide') === 'off' } catch { /* Storage can be off. */ } if (!hidden.value) remark(); addEventListener('pointermove', watchPointer, { passive: true }); addEventListener('keydown', keys); addEventListener('pointerdown', outside) })
onBeforeUnmount(() => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); removeEventListener('pointermove', watchPointer); removeEventListener('keydown', keys); removeEventListener('pointerdown', outside) })
</script>

<template>
  <aside v-if="!hidden && !tour" ref="root" class="guide no-print" :aria-label="d.name">
    <Transition name="pop">
      <div v-if="open" id="guide-panel" class="pane pane-thick r-pane panel">
        <form class="flex items-end gap-2" @submit.prevent="search">
          <UFormField :label="d.ask" class="min-w-0 flex-1" :ui="{ label: 'display text-lg' }"><UInput v-model="words" :placeholder="d.placeholder" size="lg" class="w-full" autofocus /></UFormField>
          <UButton type="submit" icon="i-lucide-search" size="lg" color="neutral" :aria-label="d.search" />
        </form>
        <div aria-live="polite">
          <ul v-if="found?.length" class="mt-3 space-y-1"><li v-for="page in found" :key="page.url"><UButton :to="page.url" :label="page.title" trailing-icon="i-lucide-arrow-right" color="neutral" variant="ghost" block class="justify-between text-left" /></li></ul>
          <p v-else-if="found" class="mt-3 text-toned">{{ d.none }}</p>
        </div>
        <ul v-if="!found?.length" class="mt-4 grid gap-1.5">
          <li v-for="one in d.go" :key="one.to"><UButton :to="to(one.to)" :label="one.label" :icon="one.icon" color="neutral" variant="ghost" block class="justify-start" /></li>
          <li><UButton :label="t.watch" icon="i-lucide-mouse-pointer-2" color="neutral" variant="ghost" block class="justify-start" @click="visit" /></li>
        </ul>
        <p class="mt-4 border-t border-default pt-3 text-xs text-muted">{{ d.note }} <button type="button" class="cursor-pointer underline underline-offset-2" @click="hide">{{ d.hide }}</button></p>
      </div>
      <p v-else-if="tip" class="pane pane-thick r-pane tip" role="status">{{ tip }}</p>
    </Transition>
    <button ref="face" type="button" class="face" :aria-label="open ? d.close : d.open" :aria-expanded="open" aria-controls="guide-panel" @click="toggle">
      <svg viewBox="0 0 92 64" aria-hidden="true">
        <g fill="var(--ui-bg)"><circle cx="30" cy="30" r="18" /><circle cx="62" cy="30" r="18" /></g>
        <g class="lids"><g :transform="`translate(${eyes.x} ${eyes.y})`" fill="var(--ui-text-highlighted)"><circle cx="31.5" cy="30" r="7.5" /><circle cx="60.5" cy="30" r="7.5" /><g fill="var(--ui-bg)"><circle cx="34" cy="27" r="2.4" /><circle cx="63" cy="27" r="2.4" /></g></g></g>
        <g fill="none" stroke-width="8"><circle cx="62" cy="30" r="20" stroke="var(--person)" /><circle cx="30" cy="30" r="20" stroke="var(--agent)" /><path d="M46 18a20 20 0 0 0-3.4 7.2" stroke="var(--person)" /></g>
        <path class="mouth" :d="happy || tip ? 'M39 55q7 8 14 0' : 'M41 56q5 4 10 0'" fill="none" stroke="var(--ui-text-highlighted)" stroke-width="3.2" stroke-linecap="round" />
      </svg>
    </button>
  </aside>
</template>

<style scoped>
.guide { position: fixed; right: max(1rem, env(safe-area-inset-right)); bottom: max(1rem, env(safe-area-inset-bottom)); z-index: 45; display: flex; flex-direction: column; align-items: flex-end; gap: 0.6rem; pointer-events: none; view-transition-name: guide; }
.guide > * { pointer-events: auto; }
/* Text can be under it: no see-through here. */
.panel, .tip { --bg: var(--ui-bg); }
.face { width: 4.6rem; cursor: pointer; filter: drop-shadow(0 8px 12px color-mix(in oklab, var(--shade) 45%, transparent)); border-radius: 1.6rem; transition: transform 0.3s cubic-bezier(0.2, 1.6, 0.4, 1); }
.face svg { display: block; width: 100%; overflow: visible; }
.face:hover { transform: scale(1.1) rotate(-4deg); }
.face:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 5px; }
.panel { width: min(22rem, calc(100vw - 2rem)); max-height: calc(100svh - 11rem); overflow-y: auto; padding: 1.25rem; }
.tip { max-width: 16rem; padding: 0.8rem 1.1rem; font-size: 0.95rem; font-weight: 550; color: var(--ui-text-highlighted); }
.pop-enter-active, .pop-leave-active { transition: opacity 0.2s, transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1); transform-origin: bottom right; }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: scale(0.8) translateY(1rem); }
@media (max-width: 639px) { .face { width: 3.7rem; } }
@media (prefers-reduced-motion: no-preference) {
  .face svg { animation: bob 3.6s ease-in-out infinite alternate; }
  .lids { transform-origin: 46px 30px; animation: blink 5.2s infinite; }
  @keyframes bob { from { transform: translateY(2px) rotate(-2deg); } to { transform: translateY(-5px) rotate(2deg); } }
  @keyframes blink { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(0.08); } }
}
</style>
