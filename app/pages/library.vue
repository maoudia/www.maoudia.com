<script setup lang="ts">
const { t, lang } = useSite()
const d = computed(() => t.value.library)
usePageSeo({ title: t.value.library.title, description: t.value.library.text, other: lang.value === 'fr' ? '/library/' : '/fr/library/' })
</script>

<template>
  <UContainer class="pt-10 pb-24 lg:pt-16">
    <h1 class="display text-5xl sm:text-6xl">{{ d.title }}</h1>
    <p class="mt-5 max-w-2xl text-lg text-toned">{{ d.text }}</p>
    <ClientOnly><LazyBookLibrary class="mt-8" /></ClientOnly>
    <h2 class="display mt-16 mb-8 text-3xl">{{ d.all }}</h2>
    <BookList />
  </UContainer>
</template>
