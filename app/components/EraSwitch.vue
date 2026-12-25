<script setup lang="ts">
// The three ways to work. The portrait of the hero, the guide and this switch share one state.
defineProps<{ line?: boolean }>()
const { lang } = useSite()
const level = useLevel()
const m = computed(() => method[lang.value])
const id = useId(), split = useSplit()
const said = computed(() => level.value !== 'fusion' ? m.value.levels[level.value].line : split.value < 8 ? m.value.alone : split.value > 92 ? m.value.levels.hand.line : m.value.levels.fusion.line)
</script>

<template>
  <div class="era">
    <div class="well inline-flex rounded-full p-1" role="radiogroup" :aria-label="m.pick">
      <label v-for="item in LEVELS" :key="item" :class="level === item && 'on'">
        <input v-model="level" type="radio" :name="id" :value="item" class="sr-only">
        <LevelMark :level="item" class="h-4" />{{ m.levels[item].name }}
      </label>
    </div>
    <p v-if="line" class="mt-2.5 min-h-10 text-sm text-balance text-toned" aria-live="polite">{{ said }}</p>
  </div>
</template>

<style scoped>
label { position: relative; display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.95rem; border-radius: 99px; font-size: 0.875rem; font-weight: 570; white-space: nowrap; color: var(--ui-text-toned); cursor: pointer; }
@media (max-width: 639px) { label { gap: 0.35rem; padding: 0.5rem 0.55rem; font-size: 0.8125rem; } }
label.on { background: var(--ui-bg); color: var(--ui-text-highlighted); box-shadow: 0 1px 3px color-mix(in oklab, var(--shade) 40%, transparent); }
label:has(input:focus-visible) { outline: 2px solid var(--ui-primary); }
</style>
