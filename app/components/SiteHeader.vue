<script setup lang="ts">
const { t, to } = useSite()
const route = useRoute()
const other = useState<string>('other', () => '/fr/')
const at = (path: string) => path.startsWith('/') ? path : path.startsWith('#') ? `${to()}${path}` : to(path)
// The menu asks who you are, so that nobody has to explore to find their page.
const open = ref('')
watch(() => route.fullPath, () => { open.value = '' })
const items = computed(() => [
  ...Object.entries(t.value.nav).map(([slug, label]) => ({ label, to: to(`${slug}/`), active: route.path.startsWith(to(slug)) })),
  { label: t.value.explore.nav, slot: 'doors' as const, value: 'doors', active: t.value.explore.list.some((room) => route.path.startsWith(at(room.to))), children: t.value.explore.groups.flatMap((group) => group.list.map((door) => ({ label: door.name, icon: group.icon, to: at(door.to) }))) },
])
</script>

<template>
  <UHeader :ui="{ center: 'hidden lg:flex', left: 'lg:flex-none', right: 'lg:flex-none' }">
    <template #left>
      <NuxtLink :to="to()" class="me flex shrink-0 items-center gap-2.5 rounded-full font-semibold tracking-tight text-highlighted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <span class="face size-9"><img src="/images/avatar.webp" alt="" width="36" height="36"><img src="/images/avatar.webp" alt="" width="36" height="36" class="twin"></span><span class="whitespace-nowrap max-sm:text-sm lg:max-xl:sr-only">Moncef AOUDIA</span>
      </NuxtLink>
    </template>
    <UNavigationMenu v-model="open" aria-label="Menu" :items="items" variant="link" color="neutral" :ui="{ link: 'max-xl:px-1.5 text-toned', viewport: 'r-pane bg-default ring ring-default shadow-xl' }">
      <template #doors-content>
        <div class="grid grid-cols-3 gap-6 p-6">
          <div v-for="group in t.explore.groups" :key="group.name"><p class="flex items-center gap-2 font-semibold text-highlighted"><UIcon :name="group.icon" class="size-5 text-(--person)" />{{ group.name }}</p><ul class="mt-3 space-y-0.5"><li v-for="door in group.list" :key="door.to"><NuxtLink :to="at(door.to)" class="-mx-3 block rounded-full px-3 py-1.5 text-sm text-toned hover:bg-elevated hover:text-highlighted focus-visible:outline-2 focus-visible:outline-primary" @click="open = ''">{{ door.name }}</NuxtLink></li></ul></div>
        </div>
      </template>
    </UNavigationMenu>
    <template #right>
      <SiteSearch />
      <ViewSwitch class="shrink-0" />
      <UPopover :content="{ align: 'end', sideOffset: 14 }">
        <UButton icon="i-lucide-sliders-horizontal" color="neutral" variant="ghost" size="sm" :aria-label="t.look.title" />
        <template #content><LookDesk class="w-[min(92vw,34rem)] justify-center! p-5" /></template>
      </UPopover>
      <UButton :to="other" :label="t.otherLang === 'English' ? 'EN' : 'FR'" :aria-label="`${t.otherLang === 'English' ? 'EN' : 'FR'}, ${t.otherLang}`" color="neutral" variant="ghost" size="sm" class="max-lg:hidden" />
    </template>
    <template #body>
      <UNavigationMenu :items="items" orientation="vertical" class="-mx-2.5" :ui="{ link: 'text-lg py-3' }" />
      <USeparator class="my-5" />
      <UButton :to="other" :label="t.otherLang" icon="i-lucide-languages" color="neutral" variant="outline" />
    </template>
  </UHeader>
</template>

<style scoped>
/* On hover the icon grows, tilts, and the agent slides over half of the face. */
.face { position: relative; display: block; perspective: 300px; }
.face img { width: 100%; height: 100%; transition: transform 0.55s cubic-bezier(0.2, 1.6, 0.4, 1), clip-path 0.6s cubic-bezier(0.3, 0, 0.2, 1); }
.twin { position: absolute; inset: 0; clip-path: inset(0 0 0 100%); filter: grayscale(1) sepia(1) hue-rotate(185deg) saturate(3.2); }
.me:hover img, .me:focus-visible img { transform: scale(1.28) rotateY(-14deg) rotateZ(-3deg); }
.me:hover .twin, .me:focus-visible .twin { clip-path: inset(0 0 0 50%); }
@media (prefers-reduced-motion: reduce) { .face img { transition: none; } }
</style>
