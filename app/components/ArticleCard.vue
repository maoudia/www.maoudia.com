<script setup lang="ts">
const props = defineProps<{ article: Article; wide?: boolean }>()
const { t, day } = useSite()
/** The tag pages of the language of the article: a card can show an article in the other one. */
const base = computed(() => (langOf(props.article.path) === 'fr' ? '/fr/tags/' : '/tags/'))
const name = computed(() => props.article.path.split('/').pop())
</script>

<template>
  <UBlogPost
    :to="`${article.path}/`"
    :title="article.title"
    :description="article.description"
    variant="outline"
    :orientation="wide ? 'horizontal' : 'vertical'"
    :ui="{
      header: 'aspect-[2/1] overflow-hidden',
      title: wide ? 'display text-3xl lg:text-4xl text-balance' : 'display text-xl text-balance',
      description: 'line-clamp-3 text-toned',
      body: wide ? 'lg:p-8' : '',
    }"
  >
    <template #header
      ><div class="size-full" :style="{ viewTransitionName: `cover-${name}` }">
        <ArticleCover :kind="article.cover" :play="wide" /></div
    ></template>
    <template #date
      ><time :datetime="article.date">{{ day(article.date!) }}</time> · {{ article.minutes }} {{ t.minutes }}</template
    >
    <!-- The whole card is a link: the tags stand in front of it. -->
    <template v-if="article.tags?.length" #authors>
      <ul class="pointer-events-auto relative z-1 flex w-fit flex-wrap gap-1.5">
        <li v-for="tag in article.tags.slice(0, 4)" :key="tag">
          <UButton :to="`${base}${tagSlug(tag)}/`" :label="tag" size="xs" color="neutral" variant="soft" class="tag" />
        </li>
      </ul>
    </template>
  </UBlogPost>
</template>
