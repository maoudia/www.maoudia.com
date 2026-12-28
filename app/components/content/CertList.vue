<script setup lang="ts">
const { lang } = useSite()
const when = (date: string) =>
  new Intl.DateTimeFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
</script>

<template>
  <ul class="not-prose mt-6 grid gap-3 sm:grid-cols-2">
    <li v-for="one in certs" :key="one.to">
      <NuxtLink :to="one.to" target="_blank" class="cert"
        ><img :src="one.logo" alt="" width="52" height="52" loading="lazy" /><span
          ><b>{{ one.name }}</b
          >{{ one.by }}<small>{{ when(one.date) }}</small></span
        ><UIcon name="i-lucide-arrow-up-right" class="size-4 shrink-0"
      /></NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.cert {
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 100%;
  padding: 0.85rem 1rem;
  border-radius: var(--r-in);
  line-height: 1.35;
  color: var(--ui-text-toned);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border);
  transition: box-shadow 0.2s;
}
.cert:hover {
  box-shadow: inset 0 0 0 2px var(--person);
}
.cert:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
.cert span {
  flex: 1;
}
.cert b {
  display: block;
  color: var(--ui-text-highlighted);
}
.cert small {
  display: block;
  font-size: 0.8125rem;
  color: var(--ui-text-muted);
}
img {
  flex: none;
  width: 3.25rem;
  height: 3.25rem;
  object-fit: contain;
}
</style>
