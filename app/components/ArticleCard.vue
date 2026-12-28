<script setup lang="ts">
const props = defineProps<{
  article: Article
  wide?: boolean
  /** On a shelf that turns its cards, a tag is too narrow to touch: it is a word, not a link. */
  turned?: boolean
}>()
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
    <!-- The whole card is a link: the tags stand in front of it, each big enough for a finger. -->
    <template v-if="article.tags?.length" #authors>
      <ul class="relative z-1 flex w-fit flex-wrap gap-2" :class="!turned && 'pointer-events-auto'">
        <li v-for="tag in article.tags.slice(0, 4)" :key="tag">
          <UBadge v-if="turned" :label="tag" color="neutral" variant="soft" class="tag min-h-6" />
          <UButton
            v-else
            :to="`${base}${tagSlug(tag)}/`"
            :label="tag"
            size="xs"
            color="neutral"
            variant="soft"
            class="tag min-h-6"
          />
        </li>
      </ul>
    </template>
  </UBlogPost>
</template>
