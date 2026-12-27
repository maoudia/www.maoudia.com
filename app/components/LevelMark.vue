<script setup lang="ts">
/** A person, a person with an agent, or both in one. */
defineProps<{ level: Level }>()
</script>

<template>
  <svg :viewBox="level === 'boosted' ? '0 0 40 24' : '0 0 24 24'" aria-hidden="true">
    <defs>
      <clipPath id="level-half"><path d="M12 0h12v24H12z" /></clipPath>
    </defs>
    <rect v-if="level === 'boosted'" x="17" y="2" width="21" height="20" rx="6" fill="var(--agent)" />
    <circle
      cx="12"
      cy="12"
      r="10.5"
      fill="var(--person)"
      :stroke="level === 'boosted' ? 'var(--ui-bg)' : 'none'"
      stroke-width="2"
    />
    <rect
      v-if="level === 'fusion'"
      x="1.5"
      y="1.5"
      width="21"
      height="21"
      rx="6"
      fill="var(--agent)"
      clip-path="url(#level-half)"
    />
  </svg>
</template>
