<script setup lang="ts">
const { lang, t, to } = useSite()
useHead({ title: () => t.value.notFound, htmlAttrs: { lang } })
const doors = computed(() => [
  { label: t.value.home, icon: 'i-lucide-house', path: '' },
  { label: t.value.nav.experience, icon: 'i-lucide-route', path: 'experience/' },
  { label: t.value.nav.blog, icon: 'i-lucide-newspaper', path: 'blog/' },
])
</script>

<template>
  <UApp>
    <div class="sky" aria-hidden="true"><i /><i /><i /></div>
    <SiteHeader />
    <UMain id="main">
      <UContainer class="py-6 sm:py-10">
        <LostScene />
        <div class="mx-auto mt-8 max-w-2xl text-center">
          <h1 class="display text-3xl sm:text-5xl">{{ t.lost.title }}</h1>
          <p class="mt-4 text-lg text-toned">{{ t.notFoundText }}</p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <UButton
              v-for="(door, i) in doors"
              :key="door.path"
              :label="door.label"
              :icon="door.icon"
              size="xl"
              color="neutral"
              :variant="i ? 'outline' : 'solid'"
              @click="clearError({ redirect: to(door.path) })"
            />
          </div>
        </div>
      </UContainer>
    </UMain>
    <SiteFooter />
    <HoverName />
  </UApp>
</template>
