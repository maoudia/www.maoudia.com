<script setup lang="ts">
const { t, to } = useSite()
const route = useRoute()
const other = useState<string>('other', () => '/fr/')
const items = computed(() => Object.entries(t.value.nav).map(([slug, label]) => ({ label, to: to(`${slug}/`), active: route.path.startsWith(to(slug)) })))
</script>

<template>
  <UHeader :ui="{ center: 'hidden lg:flex', left: 'lg:flex-none', right: 'lg:flex-none' }">
    <template #left>
      <NuxtLink :to="to()" class="flex shrink-0 items-center gap-2.5 rounded-full font-semibold tracking-tight text-highlighted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <img src="/images/avatar.webp" alt="" width="36" height="36" class="size-9"><span class="max-sm:sr-only">Moncef Aoudia</span>
      </NuxtLink>
    </template>
    <UNavigationMenu aria-label="Menu" :items="items" variant="link" color="neutral" :ui="{ link: 'max-xl:px-1.5 text-toned' }" />
    <template #right>
      <SiteSearch />
      <ViewSwitch class="shrink-0" />
      <UPopover :content="{ align: 'end', sideOffset: 14 }">
        <UButton icon="i-lucide-sliders-horizontal" color="neutral" variant="ghost" size="sm" :aria-label="t.look.title" />
        <template #content><LookDesk class="w-[min(92vw,34rem)] justify-center! p-5" /></template>
      </UPopover>
      <UButton :to="other" :label="t.otherLang === 'English' ? 'EN' : 'FR'" :aria-label="`${t.otherLang === 'English' ? 'EN' : 'FR'}, ${t.otherLang}`" color="neutral" variant="ghost" size="sm" class="max-lg:hidden" />
    </template>
    <template #body>
      <UNavigationMenu :items="items" orientation="vertical" class="-mx-2.5" :ui="{ link: 'text-lg py-3' }" />
      <USeparator class="my-5" />
      <UButton :to="other" :label="t.otherLang" icon="i-lucide-languages" color="neutral" variant="outline" />
    </template>
  </UHeader>
</template>
