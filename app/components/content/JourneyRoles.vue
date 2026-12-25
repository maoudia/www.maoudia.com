<script setup lang="ts">
const { lang } = useSite()
const { data } = await useRoles()
</script>

<template>
  <div class="not-prose">
    <section v-for="role in data?.toReversed()" :id="roleId(role.path)" :key="role.path" class="role relative grid scroll-mt-28 gap-x-8 pb-12 pl-8 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
      <p class="pt-0.5 text-sm text-muted">{{ period(role, lang) }}</p>
      <div>
        <h3 class="display text-xl">{{ role.title }}</h3>
        <p class="mt-0.5 text-toned">{{ role.company }}</p>
        <p class="mt-3 font-medium text-highlighted">{{ role.summary }}</p>
        <ul class="mt-3 flex flex-wrap gap-1.5"><li v-for="item in role.brings" :key="item"><UBadge :label="item" color="secondary" variant="subtle" /></li></ul>
        <ContentRenderer :value="role" />
        <ul class="mt-4 flex flex-wrap gap-1.5"><li v-for="item in role.stack" :key="item"><UBadge :label="item" color="neutral" variant="soft" /></li></ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.role::before { content: ''; position: absolute; left: 5px; top: 1rem; bottom: -0.4rem; width: 2px; background: var(--ui-border-accented); }
.role::after { content: ''; position: absolute; left: 0; top: 0.4rem; width: 12px; height: 12px; border-radius: 50%; background: var(--person); }
@media print { .role { padding-bottom: 1.25rem; } }
</style>
