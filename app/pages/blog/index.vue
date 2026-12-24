<script setup lang="ts">
const { lang, t } = useSite()
usePageSeo({ title: t.value.blogTitle, description: t.value.blogText, other: lang.value === 'fr' ? '/blog/' : '/fr/blog/' })
</script>

<template>
  <UContainer class="pb-24">
    <UPageHeader :title="t.blogTitle" :description="t.blogText" class="mb-8 border-0 pb-0" :ui="{ title: 'text-4xl sm:text-5xl font-semibold tracking-tight' }" />
    <ArticleList />
  </UContainer>
</template>
