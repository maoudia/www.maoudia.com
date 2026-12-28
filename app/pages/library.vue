<script setup lang="ts">
const { lang } = useSite()
const words = computed(() => pageText[lang.value].library)
usePageSeo({
  title: pageText[lang.value].library.title,
  description: pageText[lang.value].library.text,
  other: lang.value === 'fr' ? '/library/' : '/fr/library/',
})
</script>

<template>
  <UContainer class="pt-10 pb-24 lg:pt-16">
    <h1 class="display text-5xl sm:text-6xl">{{ words.title }}</h1>
    <p class="mt-5 max-w-2xl text-lg text-toned">{{ words.text }}</p>
    <ClientOnly><LazyBookLibrary class="mt-8" /></ClientOnly>
    <h2 class="display mt-16 mb-8 text-3xl">{{ words.all }}</h2>
    <BookList />
  </UContainer>
</template>
