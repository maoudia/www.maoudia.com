<script setup lang="ts">
// On a phone and a tablet, the pages stay under the thumb: the four main ones, and one button for all the others.
const { t, to } = useSite()
const route = useRoute()
const other = useState<string>('other', () => '/fr/')
const at = (path: string) => path.startsWith('/') ? path : path.startsWith('#') ? `${to()}${path}` : to(path)
const main = computed(() => [{ slug: 'experience', icon: 'i-lucide-route' }, { slug: 'work-with-me', icon: 'i-lucide-handshake' }, { slug: 'mind', icon: 'i-lucide-brain' }, { slug: 'blog', icon: 'i-lucide-newspaper' }].map((one) => ({ ...one, label: t.value.dockNames[one.slug as 'mind'], to: to(`${one.slug}/`), active: route.path.startsWith(to(one.slug)) })))
const sheet = useTemplateRef('sheet'), open = ref(false)
function show() { sheet.value?.showModal(); open.value = true }
function outside(event: MouseEvent) { if (event.target === sheet.value) sheet.value?.close() }
watch(() => route.fullPath, () => sheet.value?.close())
</script>

<template>
  <div class="no-print lg:hidden">
    <nav class="bar pane pane-thick" :aria-label="t.dock">
      <NuxtLink v-for="one in main" :key="one.slug" :to="one.to" :aria-current="one.active ? 'page' : undefined"><UIcon :name="one.icon" />{{ one.label }}</NuxtLink>
      <button type="button" class="all" aria-haspopup="dialog" :aria-expanded="open" @click="show"><UIcon name="i-lucide-layout-grid" />{{ t.dockNames.all }}</button>
    </nav>
    <dialog ref="sheet" class="sheet pane-thick" :aria-label="t.menu" @close="open = false" @click="outside">
      <div class="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-8">
        <div class="flex items-center justify-between gap-4"><p class="display text-2xl">{{ t.menu }}</p><div class="flex gap-1"><UButton :to="other" :label="t.otherLang" icon="i-lucide-languages" color="neutral" variant="outline" size="sm" /><UButton icon="i-lucide-x" color="neutral" variant="ghost" :aria-label="t.guide.close" @click="sheet?.close()" /></div></div>
        <div class="mt-5 grid gap-6 sm:grid-cols-3">
          <div v-for="group in t.explore.groups" :key="group.name"><p class="flex items-center gap-2 font-semibold text-highlighted"><UIcon :name="group.icon" class="size-5 text-(--person)" />{{ group.name }}</p><ul class="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-1"><li v-for="door in group.list" :key="door.to"><NuxtLink :to="at(door.to)" class="door well" @click="sheet?.close()">{{ door.name }}</NuxtLink></li></ul></div>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.bar { position: fixed; z-index: 44; left: 50%; bottom: max(0.6rem, env(safe-area-inset-bottom)); translate: -50% 0; display: flex; width: min(30rem, calc(100vw - 1.25rem)); padding: 0.3rem; border-radius: 1.6rem; --bg: var(--ui-bg); view-transition-name: dock; }
.bar > * { display: flex; flex: 1 1 0; flex-direction: column; align-items: center; gap: 0.2rem; min-width: 0; padding: 0.5rem 0.2rem 0.45rem; border-radius: 1.3rem; font-size: 0.75rem; line-height: 1.1; font-weight: 570; white-space: nowrap; color: var(--ui-text-toned); cursor: pointer; }
.bar .iconify { font-size: 1.3rem; } .bar [aria-current] { background: var(--person-soft); color: var(--ui-text-highlighted); }
.all { background: var(--ui-bg-inverted); color: var(--ui-bg) !important; }
.bar > :focus-visible, .door:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 1px; }
.sheet { position: fixed; inset: auto 0 0; width: 100%; max-width: 48rem; max-height: 86svh; margin: 0 auto; padding: 0; overflow-y: auto; border: 0; border-radius: var(--r) var(--r) 0 0; color: var(--ui-text); background: var(--ui-bg); }
.sheet::backdrop { background: rgb(2 6 23 / 0.5); }
.door { display: flex; align-items: center; min-height: 2.9rem; height: 100%; padding: 0.5rem 0.9rem; border-radius: var(--r-in); font-size: 0.9rem; line-height: 1.25; color: var(--ui-text-highlighted); }
@media (prefers-reduced-motion: no-preference) { .sheet[open] { animation: rise 0.35s cubic-bezier(0.2, 0.9, 0.25, 1); } @keyframes rise { from { transform: translateY(40%); opacity: 0; } } }
</style>
