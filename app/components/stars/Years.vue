<script setup lang="ts">
// How many projects were followed each year. A click opens the year.
defineProps<{ years: ReturnType<typeof countYears> }>()
const emit = defineEmits<{ open: [year: number] }>()
const { lang } = useSite()
const texts = computed(() => starsText[lang.value])
</script>

<template>
  <div class="pane r-pane when">
    <p class="text-sm font-semibold text-highlighted">{{ texts.years }}</p>
    <div class="years" role="group" :aria-label="texts.years">
      <button
        v-for="one in years"
        :key="one.year"
        type="button"
        class="year"
        :aria-label="`${one.year}, ${texts.found(one.sum)}`"
        @click="emit('open', one.year)"
      >
        <span class="rail"><i :style="{ height: `${Math.max(8, one.high * 100)}%` }" /></span><b>{{ one.year }}</b>
      </button>
    </div>
  </div>
</template>

<style scoped>
.when {
  margin-top: 2.5rem;
  padding: 1.1rem 1.25rem;
}
.years {
  display: flex;
  gap: clamp(0.25rem, 1vw, 0.75rem);
  margin-top: 0.75rem;
}
.year {
  flex: 1;
  min-width: 0;
  border-radius: 0.6rem;
  font-size: 0.75rem;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.rail {
  display: flex;
  align-items: flex-end;
  height: 4.5rem;
}
.rail i {
  width: 100%;
  border-radius: 0.5rem;
  background: color-mix(in oklab, var(--agent) 45%, transparent);
  transition: background 0.2s;
}
.year:hover i {
  background: var(--agent);
}
.year b {
  display: block;
  padding-top: 0.35rem;
  font-weight: 600;
}
.year:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
@media (max-width: 639px) {
  .year b {
    font-size: 0.625rem;
  }
}
</style>
