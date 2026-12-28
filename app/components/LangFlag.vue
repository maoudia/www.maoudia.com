<script setup lang="ts">
defineProps<{ code: 'fr' | 'en' }>()
</script>

<template>
  <svg viewBox="0 0 20 20" aria-hidden="true" class="shrink-0 rounded-full">
    <template v-if="code === 'fr'">
      <path fill="#fff" d="M0 0h20v20H0z" />
      <path fill="#1d4ed8" d="M0 0h7v20H0z" />
      <path fill="#e11d2e" d="M13 0h7v20h-7z" />
    </template>
    <template v-else>
      <path fill="#1e3a8a" d="M0 0h20v20H0z" />
      <path stroke="#fff" stroke-width="4" d="m0 0 20 20M20 0 0 20" />
      <path stroke="#e11d2e" stroke-width="1.6" d="m0 0 20 20M20 0 0 20" />
      <path stroke="#fff" stroke-width="6.5" d="M10 0v20M0 10h20" />
      <path stroke="#e11d2e" stroke-width="3.6" d="M10 0v20M0 10h20" />
    </template>
  </svg>
</template>
