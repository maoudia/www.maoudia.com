<script setup lang="ts">
const { lang, t, to } = useSite()
const tour = useState('tour', () => false)
const { data } = await useArticles()
const shelf = computed(() => (data.value ?? []).filter((article) => langOf(article.path) === lang.value || !article.translation)
  .sort((a, b) => Number(langOf(b.path) === lang.value) - Number(langOf(a.path) === lang.value)))
const bent = ref(false)
// The scene is not in the first load: the page is complete without it.
const idle = ref(false)
onMounted(() => onNuxtReady(() => { idle.value = true }))
usePageSeo({ title: t.value.headline.join(' '), description: t.value.intro, other: lang.value === 'fr' ? '/' : '/fr/', home: true, markdown: true })
</script>

<template>
  <div>
    <section class="hero">
      <LazyHeroRings v-if="idle" @ready="bent = $event" />
      <UContainer class="w-full">
        <h1 class="text-[clamp(3.2rem,8.6vw,7.8rem)]" :class="bent && 'bent'"><span>{{ t.headline[0] }}</span> <span class="agent">{{ t.headline[1] }}</span> <span>{{ t.headline[2] }}</span></h1>
        <p class="mt-6 max-w-lg text-lg text-toned">{{ t.intro }}</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <UButton :to="to('work-with-me/')" :label="t.seeWork" size="xl" color="neutral" trailing-icon="i-lucide-arrow-right" />
          <UButton :label="t.watch" icon="i-lucide-mouse-pointer-2" size="xl" color="neutral" variant="outline" @click="tour = true" />
        </div>
      </UContainer>
      <UContainer class="w-full">
        <div class="desk-pane pane r-pane px-4 py-5 sm:px-7"><LookDesk /></div>
      </UContainer>
    </section>

    <UContainer class="pt-20 lg:pt-28">
      <JourneyGame />
    </UContainer>

    <section class="overflow-hidden pt-24 lg:pt-32">
      <UContainer class="flex flex-wrap items-end justify-between gap-4">
        <div><h2 class="display text-4xl sm:text-5xl">{{ t.latest }}</h2><p class="mt-3 max-w-2xl text-lg text-toned">{{ t.blogText }}</p></div>
        <UButton :to="to('blog/')" :label="t.allArticles" variant="link" color="neutral" trailing-icon="i-lucide-arrow-right" class="px-0" />
      </UContainer>
      <ArticleShelf :articles="shelf" />
    </section>

    <UContainer class="space-y-28 py-20 lg:space-y-36 lg:py-28">
      <section>
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ t.match.title }}</h2>
        <p class="mt-5 max-w-2xl text-lg text-toned">{{ t.match.text }}</p>
        <RoleMatch class="mt-10" />
      </section>

      <section>
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ t.team.title }}</h2>
        <AgentTeam class="mt-10" />
      </section>

      <section>
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ t.mcpTitle }}</h2>
        <p class="mt-5 max-w-3xl text-lg text-toned">{{ t.mcpText }}</p>
        <McpDemo class="mt-10" />
        <UButton :to="to('agents/')" :label="t.mcpLink" variant="link" color="neutral" trailing-icon="i-lucide-arrow-right" class="mt-6 px-0" />
      </section>

      <section>
        <h2 class="display text-4xl sm:text-5xl">{{ t.offersTitle }}</h2>
        <div class="mt-10 grid gap-6 md:grid-cols-6">
          <UPageCard v-for="(offer, i) in t.offers" :key="offer.art" :title="offer.name" :description="offer.text" :to="to('work-with-me/')" class="rise" :class="i < 2 ? 'md:col-span-3' : 'md:col-span-2'" :ui="{ title: 'display text-2xl', container: 'gap-y-6', description: 'text-toned' }">
            <template #header><OfferArt :kind="offer.art" /></template>
          </UPageCard>
        </div>
      </section>

      <section>
        <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 class="display text-4xl sm:text-5xl">{{ t.proofTitle }}</h2>
            <p class="mt-5 text-lg text-toned">{{ t.proofText }}</p>
            <UButton to="https://retroboard.maoudia.com" target="_blank" :label="t.proofLink" color="neutral" variant="outline" size="lg" trailing-icon="i-lucide-arrow-up-right" class="mt-7" />
          </div>
          <div class="pane r-pane rise p-2.5"><img src="/images/retroboard.webp" :alt="t.proofShot" width="1280" height="800" loading="lazy" class="w-full rounded-[calc(var(--round)*1.5rem)]"></div>
        </div>
        <TestField class="mt-14" />
      </section>

      <section class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="lg:order-2">
          <h2 class="display text-4xl sm:text-5xl">{{ t.lmkitTitle }}</h2>
          <p class="mt-5 text-lg text-toned">{{ t.lmkitText }}</p>
          <div class="mt-7 flex flex-wrap gap-3">
            <UButton :to="lang === 'fr' ? '/fr/blog/des-agents-avec-et-sans-openspec/' : '/blog/agents-with-and-without-openspec/'" :label="t.lmkitCompare" color="neutral" size="lg" trailing-icon="i-lucide-arrow-right" />
            <UButton to="https://github.com/maoudia/litertlm-tools" target="_blank" :label="t.lmkitLink" color="neutral" variant="outline" size="lg" icon="i-simple-icons-rust" trailing-icon="i-lucide-arrow-up-right" />
          </div>
        </div>
        <div class="pane r-pane rise p-2.5"><img src="/images/lmkit.webp" :alt="t.lmkitShot" width="1400" height="1145" loading="lazy" class="w-full rounded-[calc(var(--round)*1.5rem)]"></div>
      </section>

      <section>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="display text-4xl sm:text-5xl">{{ t.connectTitle }}</h2>
          <UButton :to="to('connect/')" :label="t.connectLink" variant="link" color="neutral" trailing-icon="i-lucide-arrow-right" class="px-0" />
        </div>
        <pre class="pane r-pane mt-8 overflow-x-auto p-6 font-mono text-sm sm:text-base" tabindex="0"><span class="text-muted select-none">$ </span>claude mcp add --transport http moncef {{ site.url }}/mcp</pre>
        <div class="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
          <UPageFeature v-for="way in t.connect" :key="way.name" :title="way.name" :description="way.text" :icon="way.icon" orientation="vertical" :ui="{ description: 'text-toned' }" />
        </div>
      </section>
    </UContainer>
  </div>
</template>

<style scoped>
.hero { position: relative; isolation: isolate; display: flex; flex-direction: column; justify-content: space-between; gap: 2.5rem; min-height: 100svh; margin-top: calc(var(--ui-header-height) * -1); padding: calc(var(--ui-header-height) + 3.5vh) 0 1.5rem; }
h1 { font-weight: 760; letter-spacing: -0.045em; line-height: 0.95; }
h1 span { display: block; width: fit-content; --ink: var(--ui-text-highlighted); color: var(--ink); }
.agent { font-family: var(--font-agent); }
/* The scene draws the same words, bent by the glass. The text stays here to be read, selected and found. */
h1.bent span { color: transparent; }
h1.bent ::selection { background: var(--person-soft); }
@media (max-width: 1023px) { .hero { gap: 14.5rem; } }
</style>
