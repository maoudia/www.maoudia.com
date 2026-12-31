<script setup lang="ts">
// Three ways into the same career: the systems it was about, the way of working, and the roles along a road.
const { t } = useSite()
const texts = computed(() => t.value.games)
const game = ref('labs')
const root = useTemplateRef('root')
/** The two 3D ways are fetched when the section comes near, so that a click shows them at once. */
let near: IntersectionObserver | undefined
onMounted(() => {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return
  near = new IntersectionObserver(
    ([entry]) => {
      if (!entry!.isIntersecting) return
      near!.disconnect()
      for (const ahead of [
        import('./JourneyGame.vue'),
        import('./FactoryGame.vue'),
        import('~/scenes/journey'),
        import('~/scenes/factory'),
      ])
        ahead.catch(() => {})
    },
    { rootMargin: '800px' },
  )
  near.observe(root.value!)
})
onBeforeUnmount(() => near?.disconnect())
</script>

<template>
  <div id="labs" ref="root" class="no-print scroll-mt-28">
    <h2 class="display text-4xl text-balance sm:text-5xl">
      <a class="anchor" href="#labs">{{ texts.title }}</a>
    </h2>
    <p class="mt-3 max-w-2xl text-lg text-toned">{{ texts.text }}</p>
    <div class="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4" role="group" :aria-label="texts.title">
      <button
        v-for="one in texts.list"
        :key="one.value"
        type="button"
        class="way pane-press"
        :class="game === one.value ? 'key' : 'pane'"
        :aria-pressed="game === one.value"
        @click="game = one.value"
      >
        <UIcon :name="one.icon" class="size-7 shrink-0" /><span
          ><b>{{ one.label }}</b
          ><small>{{ one.hint }}</small></span
        >
      </button>
    </div>
    <SystemLabs v-if="game === 'labs'" class="mt-8" />
    <LazyJourneyGame v-else-if="game === 'road'" class="mt-8" />
    <LazyFactoryGame v-else class="mt-8" />
  </div>
</template>

<style scoped>
.way {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  text-align: left;
  border-radius: var(--r);
  color: var(--ui-text-highlighted);
  cursor: pointer;
}
.way b {
  display: block;
  font-size: 1.125rem;
  font-weight: 680;
}
.way small {
  display: block;
  margin-top: 0.15rem;
  font-size: 0.875rem;
  line-height: 1.35;
}
.way.pane .iconify {
  color: var(--person);
}
.way:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
</style>
