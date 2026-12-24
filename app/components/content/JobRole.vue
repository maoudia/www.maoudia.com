<script setup lang="ts">
defineProps<{ title: string, company: string, period: string, stack: string }>()
</script>

<template>
  <section class="role relative grid gap-x-8 pb-12 pl-8 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
    <p class="pt-0.5 text-sm text-muted">{{ period }}</p>
    <div>
      <h3 class="text-lg font-semibold text-highlighted">{{ title }}</h3>
      <p class="text-toned">{{ company }}</p>
      <div class="[&>*:first-child]:mt-3"><slot /></div>
      <ul class="mt-4 flex flex-wrap gap-1.5"><li v-for="item in stack.split(', ')" :key="item"><UBadge :label="item" color="neutral" variant="soft" /></li></ul>
    </div>
  </section>
</template>

<style scoped>
.role::before { content: ''; position: absolute; left: 5px; top: 1rem; bottom: -0.4rem; width: 2px; background: var(--ui-border-accented); }
.role::after { content: ''; position: absolute; left: 0; top: 0.4rem; width: 12px; height: 12px; border-radius: 50%; background: var(--agent); box-shadow: 0 0 0 4px var(--ui-bg); }
@media print { .role { padding-bottom: 1.25rem; } }
</style>
