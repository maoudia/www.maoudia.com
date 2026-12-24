<script setup lang="ts">
const { lang, t, to } = useSite()
const { data } = await useArticles()
const latest = computed(() => (data.value ?? []).filter((article) => langOf(article.path) === 'en').slice(0, 3))
usePageSeo({ title: t.value.headline.join(' '), description: t.value.intro, other: lang.value === 'fr' ? '/' : '/fr/', home: true, markdown: true })
</script>

<template>
  <div>
    <section class="hero overflow-hidden">
      <UContainer class="grid grid-cols-[minmax(0,1fr)] items-center gap-14 py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <div>
          <h1 class="text-4xl font-semibold tracking-tight text-highlighted sm:text-5xl xl:text-6xl">{{ t.headline[0] }} <span class="text-muted">{{ t.headline[1] }}</span></h1>
          <p class="mt-6 max-w-xl text-lg text-toned">{{ t.intro }}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <UButton :to="to('work-with-me/')" :label="t.seeWork" size="xl" color="neutral" trailing-icon="i-lucide-arrow-right" />
            <UButton :to="to('projects/')" :label="t.seeProof" size="xl" color="neutral" variant="outline" />
          </div>
        </div>
        <ReviewDemo />
      </UContainer>
    </section>

    <UContainer class="space-y-24 py-20 lg:space-y-32 lg:py-28">
      <section>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.offersTitle }}</h2>
          <UButton :to="to('work-with-me/')" :label="t.offersLink" variant="link" trailing-icon="i-lucide-arrow-right" class="px-0" />
        </div>
        <div class="mt-10 grid gap-6 md:grid-cols-3">
          <UPageCard v-for="offer in t.offers" :key="offer.art" :title="offer.name" :description="offer.text" :to="to('work-with-me/')" spotlight class="rise" :ui="{ title: 'text-xl', container: 'gap-y-6' }">
            <template #header><OfferArt :kind="offer.art" /></template>
          </UPageCard>
        </div>
      </section>

      <section>
        <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.proofTitle }}</h2>
            <p class="mt-5 text-lg text-toned">{{ t.proofText }}</p>
            <UButton to="https://retroboard.maoudia.com" target="_blank" :label="t.proofLink" color="neutral" variant="outline" size="lg" trailing-icon="i-lucide-arrow-up-right" class="mt-7" />
          </div>
          <img src="/images/retroboard.webp" :alt="t.proofShot" width="1280" height="800" loading="lazy" class="rise w-full rounded-xl shadow-xl shadow-neutral-900/5 ring ring-default">
        </div>
        <TestField class="mt-14" />
        <div class="mt-14 grid gap-x-10 gap-y-8 border-t border-default pt-10 md:grid-cols-3">
          <UPageFeature v-for="work in t.work" :key="work.name" :title="work.name" :description="work.text" :icon="work.icon" :to="work.to" :target="work.to.startsWith('http') ? '_blank' : undefined" orientation="vertical" />
        </div>
      </section>

      <section>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.latest }}</h2>
          <UButton :to="to('blog/')" :label="t.allArticles" variant="link" trailing-icon="i-lucide-arrow-right" class="px-0" />
        </div>
        <UBlogPosts class="mt-10"><ArticleCard v-for="article in latest" :key="article.path" :article="article" class="rise" /></UBlogPosts>
      </section>
    </UContainer>
  </div>
</template>

<style scoped>
.hero { background: radial-gradient(circle, var(--ui-border-accented) 1px, transparent 1.2px) 0 0 / 22px 22px; background-color: var(--ui-bg); position: relative; }
.hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(90% 90% at 25% 40%, var(--ui-bg) 45%, transparent), linear-gradient(transparent 60%, var(--ui-bg)); }
.hero > * { position: relative; }
</style>
