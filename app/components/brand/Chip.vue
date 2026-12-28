<script setup lang="ts">
/** One choice in a row of many. */
defineProps<{ on: boolean }>()
defineEmits<{ pick: [] }>()
</script>

<template>
  <button type="button" class="opt" :class="on && 'key'" :aria-pressed="on" @click="$emit('pick')"><slot /></button>
</template>

<style scoped>
.opt {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
  cursor: pointer;
}
.opt:not(.key) {
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
}
.opt:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
</style>
