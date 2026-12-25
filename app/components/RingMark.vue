<script setup lang="ts">
/** One ring, two linked rings, or one inside the other. */
defineProps<{ level: Level }>()
</script>

<template>
  <svg viewBox="0 0 34 20" fill="none" stroke-width="3.6" aria-hidden="true">
    <circle v-if="level !== 'hand'" :cx="level === 'fusion' ? 17 : 12" cy="10" :r="level === 'fusion' ? 8 : 7" stroke="var(--agent)" />
    <circle :cx="level === 'boosted' ? 22 : 17" cy="10" :r="level === 'fusion' ? 3 : 7" stroke="var(--person)" />
    <path v-if="level === 'boosted'" d="M17 5.1a7 7 0 0 1 2 4.9" stroke="var(--agent)" />
  </svg>
</template>
