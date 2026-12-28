<script setup lang="ts">
// Words, order and the small filters. It writes in the filter of the page, which searches again.
defineProps<{
  languages: ReturnType<typeof countLanguages>
  years: ReturnType<typeof countYears>
  /** One of the small filters is on. */
  narrow: boolean
}>()
const filter = defineModel<StarFilter>('filter', { required: true })
const emit = defineEmits<{ lucky: [] }>()
const { lang } = useSite()
const texts = computed(() => starsText[lang.value])
const widen = () => {
  Object.assign(filter.value, { language: undefined, year: undefined, least: 0, alive: false })
}
</script>

<template>
  <div class="pane r-pane tools">
    <UInput
      v-model="filter.words"
      type="search"
      icon="i-lucide-search"
      size="xl"
      :placeholder="texts.hint"
      :aria-label="texts.search"
      class="min-w-0 flex-1 basis-64"
    />
    <div class="seg" role="group" :aria-label="texts.order">
      <button
        v-for="(name, id) in texts.orders"
        :key="id"
        type="button"
        class="part"
        :class="filter.order === id && 'key'"
        :aria-pressed="filter.order === id"
        @click="filter.order = id"
      >
        {{ name }}
      </button>
    </div>
    <button type="button" class="round" :aria-label="texts.lucky" :data-hint="texts.lucky" @click="emit('lucky')">
      <UIcon name="i-lucide-dices" />
    </button>
    <div v-if="years.length" class="picks" role="group" :aria-label="texts.filters">
      <label class="pick" :class="filter.least ? 'on' : ''"
        ><UIcon name="i-lucide-star" /><select v-model="filter.least" :aria-label="texts.size">
          <option :value="0">{{ texts.anySize }}</option>
          <option v-for="step in STAR_STEPS" :key="step" :value="step">
            {{ texts.atLeast(step.toLocaleString(texts.locale)) }}
          </option></select
        ><UIcon name="i-lucide-chevron-down"
      /></label>
      <label class="pick" :class="filter.language !== undefined && 'on'"
        ><UIcon name="i-lucide-code-xml" /><select v-model="filter.language" :aria-label="texts.language">
          <option :value="undefined">{{ texts.anyLanguage }}</option>
          <option v-for="one in languages" :key="one.i" :value="one.i">{{ one.name }} ({{ one.sum }})</option></select
        ><UIcon name="i-lucide-chevron-down"
      /></label>
      <label class="pick" :class="filter.year !== undefined && 'on'"
        ><UIcon name="i-lucide-calendar" /><select v-model="filter.year" :aria-label="texts.year">
          <option :value="undefined">{{ texts.anyYear }}</option>
          <option v-for="one in years.toReversed()" :key="one.year" :value="one.year">
            {{ one.year }} ({{ one.sum }})
          </option></select
        ><UIcon name="i-lucide-chevron-down"
      /></label>
      <button
        type="button"
        class="pick"
        :class="filter.alive && 'on'"
        :aria-pressed="filter.alive"
        @click="filter.alive = !filter.alive"
      >
        <UIcon :name="filter.alive ? 'i-lucide-check' : 'i-lucide-archive-x'" />{{ texts.alive }}
      </button>
      <button v-if="narrow" type="button" class="wipe" @click="widen">
        <UIcon name="i-lucide-x" />{{ texts.clear }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 0.85rem;
}
.part {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.9rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.part:not(.key):hover {
  color: var(--ui-text-highlighted);
  background: color-mix(in oklab, var(--ui-text-highlighted) 8%, transparent);
}
.part small {
  font-size: 0.75rem;
  font-weight: 500;
  opacity: 0.8;
}
.part:disabled {
  opacity: 0.45;
  pointer-events: none;
}
.picks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  width: 100%;
}
.pick {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding-inline: 1rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
  cursor: pointer;
}
.pick.on {
  outline: 2px solid var(--person);
  outline-offset: -1px;
}
.pick .iconify {
  flex: none;
  pointer-events: none;
}
.pick .iconify:first-child {
  color: var(--person);
}
.pick select {
  appearance: none;
  min-width: 0;
  margin-inline: -2.5rem -2rem;
  padding: 0.6rem 2rem 0.6rem 2.5rem;
  border-radius: 99px;
  font: inherit;
  text-overflow: ellipsis;
  background: none;
  cursor: pointer;
}
.pick select:focus-visible {
  outline: none;
}
.pick:has(select:focus-visible) {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
.pick option {
  color: #0f172a;
  background: #fff;
}
.wipe {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.4rem 0.8rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.round {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  font-size: 1.15rem;
  color: var(--ui-text-highlighted);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
  cursor: pointer;
  transition: rotate 0.3s;
}
.round:hover {
  rotate: 12deg;
}
:is(.part, .round, .year, .pick, .wipe):focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .round {
    transition: none;
  }
}
@media (max-width: 639px) {
  .tools .seg {
    flex: 1;
  }
  .tools .part {
    flex: 1;
    justify-content: center;
    padding-inline: 0.5rem;
  }
  .picks {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  .pick {
    min-width: 0;
    font-size: 0.8125rem;
    padding-inline: 0.8rem;
  }
  .wipe {
    justify-content: center;
    grid-column: 1 / -1;
  }
}
</style>
