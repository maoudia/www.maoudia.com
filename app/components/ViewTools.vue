<script setup lang="ts">
// The same small bar on everything that can be looked at closely: the mind, the library, the diagrams.
const props = defineProps<{ zoom?: number; full: boolean; max?: number }>()
const emit = defineEmits<{ zoom: [by: number]; fit: []; full: [on: boolean] }>()
const { t } = useSite()
const words = computed(() => t.value.closer)
</script>

<template>
  <div class="tools">
    <slot />
    <template v-if="props.zoom">
      <button
        type="button"
        :aria-label="words.out"
        data-hint="out"
        :disabled="props.zoom <= 1"
        @click="emit('zoom', 1 / 1.5)"
      >
        <UIcon name="i-lucide-minus" />
      </button>
      <button
        type="button"
        :aria-label="`${Math.round(props.zoom * 100)}%, ${words.fit}`"
        data-hint="fit"
        class="tabular-nums"
        :disabled="props.zoom <= 1"
        @click="emit('fit')"
      >
        {{ Math.round(props.zoom * 100) }}%
      </button>
      <button
        type="button"
        :aria-label="words.in"
        data-hint="in"
        :disabled="props.zoom >= (props.max ?? 5)"
        @click="emit('zoom', 1.5)"
      >
        <UIcon name="i-lucide-plus" />
      </button>
    </template>
    <button
      type="button"
      :aria-label="props.full ? words.leave : words.full"
      :data-hint="props.full ? 'leave' : 'full'"
      @click="emit('full', !props.full)"
    >
      <UIcon :name="props.full ? 'i-lucide-minimize-2' : 'i-lucide-maximize-2'" />
    </button>
  </div>
</template>

<style scoped>
.tools {
  display: flex;
  width: fit-content;
  padding: 0.25rem;
  border-radius: 99px;
  color: var(--ui-text-highlighted);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
  backdrop-filter: blur(12px);
}
.tools :deep(button) {
  display: grid;
  place-items: center;
  min-width: 2.4rem;
  height: 2.4rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
}
.tools :deep(button:hover:not(:disabled)) {
  background: color-mix(in oklab, var(--agent) 18%, transparent);
}
.tools :deep(button:disabled) {
  opacity: 0.55;
  cursor: default;
}
.tools :deep(button:focus-visible) {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}
</style>
