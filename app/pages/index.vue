<script setup lang="ts">
const { lang, t, to } = useSite()
const tour = useState('tour', () => false)
const { data } = await useArticles()
const latest = computed(() => (data.value ?? []).filter((article) => langOf(article.path) === lang.value || !article.translation).slice(0, 3))
usePageSeo({ title: t.value.headline.join(' '), description: t.value.intro, other: lang.value === 'fr' ? '/' : '/fr/', home: true, markdown: true })
</script>

<template>
  <div>
    <section class="hero overflow-hidden">
      <UContainer class="py-14 lg:py-20">
        <h1 class="max-w-4xl text-4xl font-semibold tracking-tight text-highlighted sm:text-5xl xl:text-6xl">{{ t.headline[0] }} <span class="text-muted">{{ t.headline[1] }}</span></h1>
        <p class="mt-6 max-w-2xl text-lg text-toned">{{ t.intro }}</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <UButton :label="t.watch" icon="i-lucide-mouse-pointer-2" size="xl" color="primary" @click="tour = true" />
          <UButton :to="to('work-with-me/')" :label="t.seeWork" size="xl" color="neutral" variant="outline" trailing-icon="i-lucide-arrow-right" />
        </div>
        <AgentTeam class="mt-12" />
      </UContainer>
    </section>

    <UContainer class="space-y-24 py-20 lg:space-y-32 lg:py-28">
      <section>
        <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.mcpTitle }}</h2>
        <p class="mt-5 max-w-3xl text-lg text-toned">{{ t.mcpText }}</p>
        <McpDemo class="mt-10" />
        <UButton :to="to('agents/')" :label="t.mcpLink" variant="link" trailing-icon="i-lucide-arrow-right" class="mt-6 px-0" />
      </section>

      <section>
        <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.reviewTitle }}</h2>
        <p class="mt-5 max-w-3xl text-lg text-toned">{{ t.reviewText }}</p>
        <ToolReview class="mt-10" />
      </section>

      <section>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.offersTitle }}</h2>
          <UButton :to="to('work-with-me/')" :label="t.offersLink" variant="link" trailing-icon="i-lucide-arrow-right" class="px-0" />
        </div>
        <div class="mt-10 grid gap-6 md:grid-cols-6">
          <UPageCard v-for="(offer, i) in t.offers" :key="offer.art" :title="offer.name" :description="offer.text" :to="to('work-with-me/')" spotlight class="rise" :class="i < 2 ? 'md:col-span-3' : 'md:col-span-2'" :ui="{ title: 'text-xl', container: 'gap-y-6' }">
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
      </section>

      <section class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="lg:order-2">
          <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.lmkitTitle }}</h2>
          <p class="mt-5 text-lg text-toned">{{ t.lmkitText }}</p>
          <UButton to="https://github.com/maoudia/litertlm-tools" target="_blank" :label="t.lmkitLink" color="neutral" variant="outline" size="lg" icon="i-simple-icons-rust" trailing-icon="i-lucide-arrow-up-right" class="mt-7" />
        </div>
        <img src="/images/lmkit.webp" :alt="t.lmkitShot" width="1400" height="1145" loading="lazy" class="rise w-full rounded-xl shadow-xl shadow-neutral-900/5 ring ring-default">
      </section>

      <section>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">{{ t.connectTitle }}</h2>
          <UButton :to="to('connect/')" :label="t.connectLink" variant="link" trailing-icon="i-lucide-arrow-right" class="px-0" />
        </div>
        <pre class="mt-8 overflow-x-auto rounded-xl bg-(--paper) p-5 font-mono text-sm ring ring-default" tabindex="0"><span class="text-dimmed select-none">$ </span>curl -O {{ site.url }}/mcp.mjs
<span class="text-dimmed select-none">$ </span>claude mcp add moncef -- node "$PWD/mcp.mjs"</pre>
        <div class="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
          <UPageFeature v-for="way in t.connect" :key="way.name" :title="way.name" :description="way.text" :icon="way.icon" orientation="vertical" />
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
