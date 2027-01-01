<script setup lang="ts">
const { t, to, door } = useSite()
const route = useRoute()
/** Symbiose sleeps beside the name: on a small phone there is room for one of them. */
const { asleep } = useGuideState()
// The menu asks who you are, so that nobody has to explore to find their page.
const open = ref('')
watch(
  () => route.fullPath,
  () => {
    open.value = ''
  },
)
const items = computed(() => [
  ...Object.entries(t.value.nav)
    .map(([slug, label]) => ({ label, to: to(`${slug}/`), active: route.path.startsWith(to(slug)) }))
    .map((one) => ({ ...one, class: one.active ? 'here' : undefined })),
  {
    label: t.value.explore.nav,
    icon: 'i-lucide-compass',
    class: 'for-you',
    slot: 'doors' as const,
    value: 'doors',
    // A page with its own entry lights that one.
    active: t.value.explore.groups
      .flatMap((group) => group.list)
      .some(({ to: page }) => !(page.replace(/\/$/, '') in t.value.nav) && route.path.startsWith(door(page))),
    children: t.value.explore.groups.flatMap((group) =>
      group.list.map((one) => ({ label: one.name, icon: one.icon, to: door(one.to) })),
    ),
  },
])
</script>

<template>
  <UHeader :toggle="false" :ui="{ center: 'hidden lg:flex', left: 'lg:flex-none', right: 'lg:flex-none lg:gap-1' }">
    <template #left>
      <NuxtLink
        :to="to()"
        class="me flex shrink-0 items-center gap-2.5 rounded-full font-semibold tracking-tight text-highlighted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <span class="face size-9"
          ><img src="/images/avatar.webp" alt="" width="36" height="36" /><img
            src="/images/avatar.webp"
            alt=""
            width="36"
            height="36"
            class="twin" /></span
        ><span
          class="whitespace-nowrap max-[22rem]:sr-only max-sm:text-sm lg:max-xl:sr-only"
          :class="asleep && 'max-[28rem]:sr-only'"
          >Moncef AOUDIA</span
        >
      </NuxtLink>
      <SleepyBed />
    </template>
    <UNavigationMenu
      v-model="open"
      aria-label="Menu"
      :items="items"
      variant="link"
      color="neutral"
      :ui="{
        link: 'px-1.5 text-toned',
        viewportWrapper: 'left-1/2 -translate-x-1/2 w-[min(62rem,80vw)]',
        viewport: 'r-pane pane pane-thick menu ring-0',
      }"
    >
      <template #doors-content>
        <DoorList class="p-5" @go="open = ''" />
      </template>
    </UNavigationMenu>
    <template #right>
      <SiteSearch />
      <ViewSwitch short class="shrink-0" />
      <UPopover :content="{ align: 'end', sideOffset: 14 }">
        <UButton
          icon="i-lucide-sliders-horizontal"
          data-hint="look"
          color="neutral"
          variant="ghost"
          size="sm"
          :aria-label="t.look.title"
        />
        <template #content><LookDesk class="w-[min(92vw,34rem)] justify-center! p-5" /></template>
      </UPopover>
      <LangSwitch short class="shrink-0 max-sm:hidden!" />
    </template>
  </UHeader>
</template>

<style scoped>
/* On hover the icon grows, tilts, and the agent slides over half of the face. */
.face {
  position: relative;
  display: block;
  perspective: 300px;
}
.face img {
  width: 100%;
  height: 100%;
  transition:
    transform 0.55s cubic-bezier(0.2, 1.6, 0.4, 1),
    clip-path 0.6s cubic-bezier(0.3, 0, 0.2, 1);
}
.twin {
  position: absolute;
  inset: 0;
  clip-path: inset(0 0 0 100%);
  filter: grayscale(1) sepia(1) hue-rotate(185deg) saturate(3.2);
}
.me:hover img,
.me:focus-visible img {
  transform: scale(1.28) rotateY(-14deg) rotateZ(-3deg);
}
.me:hover .twin,
.me:focus-visible .twin {
  clip-path: inset(0 0 0 50%);
}
@media (prefers-reduced-motion: reduce) {
  .face img {
    transition: none;
  }
}
:global(.menu) {
  --bg: var(--ui-bg);
  isolation: isolate;
}
/* The bar already blurs the page: what is inside cannot blur it again, so the menu is solid. */
:global(.menu::before) {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: color-mix(in oklab, var(--ui-bg) 60%, var(--ground));
}
:global([data-material='soft'] .menu::before) {
  background: var(--ground) !important;
}
</style>
