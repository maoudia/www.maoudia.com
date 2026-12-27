<script setup lang="ts">
const props = defineProps<{ tag?: string }>()
const { lang, t, to } = useSite()
const { data } = await useArticles()
const mine = computed(() => (data.value ?? []).filter((article) => langOf(article.path) === lang.value))
const others = computed(() => (data.value ?? []).filter((article) => langOf(article.path) !== lang.value))
const shown = computed(() =>
  props.tag ? mine.value.filter((article) => article.tags?.some((tag) => tagSlug(tag) === props.tag)) : mine.value,
)
const tags = computed(() => {
  const count = new Map<string, number>()
  for (const tag of mine.value.flatMap((article) => article.tags ?? [])) count.set(tag, (count.get(tag) ?? 0) + 1)
  return [...count]
    .filter(([tag, n]) => n > 1 || mine.value.length === 1 || tagSlug(tag) === props.tag)
    .sort((a, b) => b[1] - a[1])
})
</script>

<template>
  <nav :aria-label="t.tagTitle" class="mb-8 flex flex-wrap gap-2">
    <UButton
      :to="to('blog/')"
      :label="t.all"
      :color="tag ? 'neutral' : 'primary'"
      :variant="tag ? 'soft' : 'solid'"
      class="rounded-full"
      :class="tag && 'tag'"
    />
    <UButton
      v-for="[name, count] in tags"
      :key="name"
      :to="to(`tags/${tagSlug(name)}/`)"
      :color="tagSlug(name) === tag ? 'primary' : 'neutral'"
      :variant="tagSlug(name) === tag ? 'solid' : 'soft'"
      class="rounded-full"
      :class="tagSlug(name) !== tag && 'tag'"
    >
      {{ name }} <span class="tabular-nums" :class="tagSlug(name) !== tag && 'text-muted'">{{ count }}</span>
    </UButton>
  </nav>
  <div class="grid gap-6 md:grid-cols-2">
    <ArticleCard
      v-for="(article, i) in shown"
      :key="article.path"
      :article="article"
      :wide="i === 0"
      :class="i === 0 ? 'md:col-span-2' : 'rise'"
    />
  </div>
  <section v-if="lang === 'fr' && !tag" class="mt-16">
    <h2 class="mb-6 text-2xl font-semibold tracking-tight text-highlighted">{{ t.otherLanguage }}</h2>
    <div class="grid gap-6 md:grid-cols-2">
      <ArticleCard v-for="article in others" :key="article.path" :article="article" class="rise" />
    </div>
  </section>
</template>
