<script setup lang="ts">
// Three games about the same career. One of them will stay: delete the other two and this switch.
const { t } = useSite()
const d = computed(() => t.value.games)
const game = ref('road')
</script>

<template>
  <div class="no-print">
    <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div><h2 class="display text-4xl sm:text-5xl">{{ d.title }}</h2><p class="mt-3 max-w-2xl text-lg text-toned">{{ d.text }}</p></div>
      <UTabs v-model="game" :items="d.list" :content="false" color="neutral" class="max-sm:w-full" :ui="{ trigger: 'data-[state=inactive]:text-toned' }" />
    </div>
    <JourneyGame v-if="game === 'road'" class="mt-8" />
    <DecisionGame v-else-if="game === 'call'" class="mt-8" />
    <FactoryGame v-else class="mt-8" />
  </div>
</template>
