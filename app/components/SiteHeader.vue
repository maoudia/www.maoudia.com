<script setup lang="ts">
const { t, to } = useSite()
const route = useRoute()
const other = useState<string>('other', () => '/fr/')
const items = computed(() => Object.entries(t.value.nav).map(([slug, label]) => ({ label, to: to(`${slug}/`), active: route.path.startsWith(to(slug)) })))
</script>

<template>
  <UHeader :ui="{ title: 'text-base font-semibold tracking-tight', center: 'hidden lg:flex', left: 'lg:max-xl:flex-none', right: 'lg:max-xl:flex-none' }">
    <template #left>
      <NuxtLink :to="to()" class="flex shrink-0 items-center gap-2.5 rounded-md font-semibold tracking-tight text-highlighted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <img src="/images/avatar.webp" alt="" width="32" height="32" class="size-8 rounded-full bg-(--person-soft) object-cover">
        <span class="max-sm:sr-only">Moncef Aoudia</span>
      </NuxtLink>
    </template>
    <UNavigationMenu :items="items" variant="link" color="neutral" :ui="{ link: 'max-xl:px-1.5' }" />
    <template #right>
      <SiteSearch />
      <ViewSwitch class="shrink-0" />
      <UButton :to="other" :label="t.otherLang === 'English' ? 'EN' : 'FR'" :aria-label="t.otherLang" color="neutral" variant="ghost" size="sm" class="max-lg:hidden" />
      <UColorModeButton size="sm" class="max-lg:hidden" />
    </template>
    <template #body>
      <UNavigationMenu :items="items" orientation="vertical" class="-mx-2.5" :ui="{ link: 'text-lg py-3' }" />
      <USeparator class="my-5" />
      <div class="flex items-center justify-between">
        <UButton :to="other" :label="t.otherLang" icon="i-lucide-languages" color="neutral" variant="outline" />
        <UColorModeButton />
      </div>
    </template>
  </UHeader>
</template>
