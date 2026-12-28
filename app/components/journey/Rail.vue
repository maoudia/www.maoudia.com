<script setup lang="ts">
// The stops of the road. A click travels there.
defineProps<{ stops: { id: string; years: string }[]; stop: number }>()
const emit = defineEmits<{ go: [stop: number] }>()
const { lang } = useSite()
const texts = computed(() => pageText[lang.value].journey)
</script>

<template>
  <nav :aria-label="texts.stops">
    <button
      v-for="(one, i) in stops"
      :key="one.id"
      type="button"
      :aria-current="stop === i ? 'step' : undefined"
      @click="emit('go', i)"
    >
      <span class="dot" /><span class="max-sm:sr-only">{{ one.years }}</span>
    </button>
  </nav>
</template>

<style scoped>
button {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.7rem;
  min-height: 2.25rem;
  min-width: 2.25rem;
  justify-content: center;
  font-size: 0.8125rem;
  white-space: nowrap;
  color: var(--ui-text-toned);
  border-radius: 99px;
  cursor: pointer;
}
button[aria-current] {
  background: var(--ui-secondary);
  color: var(--ui-color-neutral-950);
  font-weight: 600;
}
button:focus-visible {
  outline: 2px solid var(--ui-primary);
}
.dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: currentColor;
}
@media (min-width: 640px) and (max-width: 900px) {
  button {
    padding-inline: 0.4rem;
  }
  .dot {
    display: none;
  }
}
</style>
