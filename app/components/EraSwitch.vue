<script setup lang="ts">
// The three ways to work. The portrait of the hero, the guide and this switch share one state.
const props = defineProps<{ line?: boolean }>()
const { lang } = useSite()
const level = useLevel()
const texts = computed(() => method[lang.value])
const id = useId()
// In the hero, Fusion starts at once with its show. Under the teams, it only changes the drawings.
const show = useState('show', () => false)
function choose(next: Level) {
  level.value = next
  if (props.line && next === 'fusion') show.value = true
}
const said = computed(() => texts.value.levels[level.value].line)
</script>

<template>
  <div class="era">
    <div class="seg w-fit max-w-full" role="radiogroup" :aria-label="texts.pick">
      <label v-for="item in LEVELS" :key="item" :class="level === item && 'on'">
        <input type="radio" :name="id" :value="item" :checked="level === item" class="sr-only" @change="choose(item)" />
        <LevelMark :level="item" class="h-4" />{{ texts.levels[item].name }}
      </label>
    </div>
    <p v-if="line" class="mt-2.5 min-h-10 text-sm text-balance text-toned" aria-live="polite">{{ said }}</p>
  </div>
</template>

<style scoped>
label {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.95rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 570;
  white-space: nowrap;
  color: var(--ui-text-toned);
  cursor: pointer;
}
@media (max-width: 639px) {
  label {
    gap: 0.35rem;
    padding: 0.5rem 0.55rem;
    font-size: 0.8125rem;
  }
}
label.on {
  background: var(--chip);
  color: var(--ui-text-highlighted);
  box-shadow: var(--chip-shadow);
}
label:has(input:focus-visible) {
  outline: 2px solid var(--ui-primary);
}
</style>
