<script setup lang="ts">
const { lang, t } = useSite()
const slug = String(useRoute().params.slug)
const { data } = await useArticles()
const name = data.value?.filter((article) => langOf(article.path) === lang.value).flatMap((article) => article.tags ?? []).find((tag) => tagSlug(tag) === slug)
if (!name) throw createError({ statusCode: 404, fatal: true })
const title = `${t.value.tagTitle} ${name}`
usePageSeo({ title, description: `${title}. ${t.value.blogText}` })
</script>

<template>
  <UContainer class="pb-24">
    <UPageHeader :title="title" class="mb-8 border-0 pb-0" :ui="{ title: 'text-4xl sm:text-5xl font-semibold tracking-tight' }" />
    <ArticleList :tag="slug" />
  </UContainer>
</template>
