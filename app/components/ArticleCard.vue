<script setup lang="ts">
const props = defineProps<{ article: Article, wide?: boolean }>()
const { t, day } = useSite()
const name = computed(() => props.article.path.split('/').pop())
</script>

<template>
  <UBlogPost :to="`${article.path}/`" :title="article.title" :description="article.description" variant="outline"
    :orientation="wide ? 'horizontal' : 'vertical'" :ui="{ header: 'aspect-[2/1] overflow-hidden', title: wide ? 'text-2xl lg:text-3xl text-balance' : 'text-lg text-balance', description: 'line-clamp-3', body: wide ? 'lg:p-8' : '' }">
    <template #header><div class="size-full" :style="{ viewTransitionName: `cover-${name}` }"><ArticleCover :kind="article.cover" :play="wide" /></div></template>
    <template #date><time :datetime="article.date">{{ day(article.date!) }}</time> · {{ article.minutes }} {{ t.minutes }}</template>
  </UBlogPost>
</template>
