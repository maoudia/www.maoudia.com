<script setup lang="ts">
// Three ways into the same career: the systems it was about, the way of working, and the roles along a road.
const { t } = useSite()
const d = computed(() => t.value.games)
const game = ref('labs')
</script>

<template>
  <div id="labs" class="no-print scroll-mt-28">
    <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div><h2 class="display text-4xl sm:text-5xl">{{ d.title }}</h2><p class="mt-3 max-w-2xl text-lg text-toned">{{ d.text }}</p></div>
      <UTabs v-model="game" :items="d.list" :content="false" color="neutral" class="max-sm:w-full" :ui="{ trigger: 'data-[state=inactive]:text-toned' }" />
    </div>
    <SystemLabs v-if="game === 'labs'" class="mt-8" />
    <LazyJourneyGame v-else-if="game === 'road'" class="mt-8" />
    <LazyFactoryGame v-else class="mt-8" />
  </div>
</template>
