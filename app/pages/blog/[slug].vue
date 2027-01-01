<script setup lang="ts">
const route = useRoute()
const { lang, t, to, day } = useSite()
const path = route.path.replace(/\/+$/, '')
const slug = String(route.params.slug)
const { data: page } = await useAsyncData(path, () =>
  queryCollection('content')
    .path(path)
    .select('title', 'description', 'date', 'updated', 'tags', 'cover', 'translation', 'minutes', 'body')
    .first(),
)
if (!page.value) throw createError({ statusCode: 404, fatal: true })
const { data: articles } = await useArticles()
const near = computed(() => {
  const mine = (articles.value ?? []).filter((article) => langOf(article.path) === lang.value)
  const at = mine.findIndex((article) => article.path === path)
  return [mine[at + 1], mine[at - 1]].filter((article) => !!article)
})
usePageSeo({
  title: page.value.title,
  description: page.value.description,
  other: page.value.translation,
  og: slug,
  markdown: true,
  article: { date: page.value.date!, updated: page.value.updated, tags: page.value.tags ?? [] },
})
</script>

<template>
  <UContainer v-if="page" class="pb-24">
    <article>
      <header class="grid items-center gap-8 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-16">
        <div>
          <UButton
            :to="to('blog/')"
            :label="t.blogTitle"
            icon="i-lucide-arrow-left"
            variant="link"
            color="neutral"
            class="mb-4 px-0"
          />
          <h1 class="display text-4xl sm:text-5xl xl:text-6xl">{{ page.title }}</h1>
          <p class="mt-5 text-lg text-toned">{{ page.description }}</p>
          <p class="mt-5 text-sm text-muted">
            <time :datetime="page.date">{{ day(page.date!) }}</time> · {{ page.minutes }} {{ t.minutes
            }}<template v-if="page.updated">
              · {{ t.updated }} <time :datetime="page.updated">{{ day(page.updated) }}</time></template
            >
          </p>
          <ForAgent class="mt-6" />
        </div>
        <div class="aspect-[2/1] pane r-pane overflow-hidden" :style="{ viewTransitionName: `cover-${slug}` }">
          <ArticleCover :kind="page.cover" play />
        </div>
      </header>
      <div class="grid gap-x-14 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <UContentToc :links="page.body.toc?.links" :title="t.toc" :aria-label="t.toc" highlight class="lg:order-2" />
        <div class="sheet pane r-pane min-w-0 px-5 pt-2 pb-10 sm:px-10 lg:max-w-[52rem]">
          <ContentRenderer :value="page" class="article" />
          <ul class="mt-12 flex flex-wrap gap-2">
            <li v-for="tag in page.tags" :key="tag">
              <UButton
                :to="to(`tags/${tagSlug(tag)}/`)"
                :label="tag"
                size="sm"
                color="neutral"
                variant="soft"
                class="tag rounded-full"
              />
            </li>
          </ul>
        </div>
      </div>
    </article>
    <nav v-if="near.length" :aria-label="t.allArticles" class="mt-20 grid gap-6 md:grid-cols-2">
      <ArticleCard v-for="article in near" :key="article.path" :article="article" />
    </nav>
    <GiscusComments />
  </UContainer>
</template>
