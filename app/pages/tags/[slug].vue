<script setup lang="ts">
const { lang, t } = useSite()
const slug = String(useRoute().params.slug)
const { data } = await useArticles()
const name = data.value
  ?.filter((article) => langOf(article.path) === lang.value)
  .flatMap((article) => article.tags ?? [])
  .find((tag) => tagSlug(tag) === slug)
if (!name) throw createError({ statusCode: 404, fatal: true })
const title = `${t.value.tagTitle} ${name}`
usePageSeo({ title, description: `${title}. ${t.value.blogText}` })
useHead({
  link: [
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title,
      href: `${lang.value === 'fr' ? '/fr' : ''}/tags/${slug}/index.xml`,
    },
  ],
})
</script>

<template>
  <UContainer class="pb-24">
    <UPageHeader :title="title" class="mb-8 border-0 pb-0" :ui="{ title: 'display text-5xl sm:text-6xl' }" />
    <ArticleList :tag="slug" />
  </UContainer>
</template>
