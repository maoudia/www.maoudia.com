<script setup lang="ts">
const { lang, t, to } = useSite()
const m = computed(() => method[lang.value])
const tour = useState('tour', () => false)
const { data } = await useArticles()
const shelf = computed(() => (data.value ?? []).filter((article) => langOf(article.path) === lang.value || !article.translation)
  .sort((a, b) => Number(langOf(b.path) === lang.value) - Number(langOf(a.path) === lang.value)))
usePageSeo({ title: t.value.headline.join(' '), description: t.value.intro, other: lang.value === 'fr' ? '/' : '/fr/', home: true, markdown: true })
</script>

<template>
  <div>
    <section class="hero">
      <UContainer class="w-full">
        <h1 class="text-[clamp(3.2rem,8vw,7.2rem)]"><span>{{ t.headline[0] }}</span> <span>{{ t.headline[1] }}</span> <span class="agent">{{ t.headline[2] }}</span></h1>
        <p class="mt-6 max-w-lg text-lg text-toned">{{ t.intro }}</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <UButton :to="to('work-with-me/')" :label="t.seeWork" size="xl" color="neutral" trailing-icon="i-lucide-arrow-right" />
          <UButton :label="t.watch" icon="i-lucide-mouse-pointer-2" size="xl" color="neutral" variant="outline" @click="tour = true" />
        </div>
      </UContainer>
      <UContainer class="w-full">
        <div class="relative">
          <div class="side">
            <Portrait eager class="me" />
            <EraSwitch line />
          </div>
        </div>
        <div class="desk-pane pane r-pane px-4 py-5 sm:px-7"><LookDesk /></div>
      </UContainer>
    </section>

    <UContainer class="space-y-24 py-20 lg:space-y-32 lg:py-28">
      <section>
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ t.strengths.title }}</h2>
        <p class="mt-5 max-w-2xl text-lg text-toned">{{ t.strengths.text }}</p>
        <dl class="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="one in t.strengths.list" :key="one.name">
              <dt class="display flex items-center gap-2.5 text-xl"><UIcon :name="one.icon" class="size-5 shrink-0 text-(--person)" />{{ one.name }}</dt>
              <dd class="mt-2 text-toned">{{ one.text }}</dd>
              <dd class="mt-2"><ULink :to="/^(https|\/)/.test(one.to) ? one.to : to(one.to)" class="text-sm font-medium text-primary underline underline-offset-4">{{ one.proof }}</ULink></dd>
            </div>
        </dl>
        <UButton :to="to('mind/')" :label="t.mind.enter" icon="i-lucide-brain" size="xl" color="neutral" variant="outline" class="mt-10" />
      </section>

      <section>
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ m.title }}</h2>
        <p class="mt-5 max-w-2xl text-lg text-toned">{{ m.text }}</p>
        <MethodLevels class="mt-10" />
        <UButton :to="to('software-factory/')" :label="t.nav['software-factory']" variant="link" color="neutral" trailing-icon="i-lucide-arrow-right" class="mt-6 px-0" />
      </section>

      <CareerGames />

      <section>
        <h2 class="display text-4xl sm:text-5xl">{{ t.offersTitle }}</h2>
        <div class="mt-10 grid gap-6 lg:grid-cols-3">
          <div v-for="offer in t.offers" :key="offer.art" class="pane r-pane rise flex flex-col p-6 sm:p-7">
            <OfferArt :kind="offer.art" />
            <h3 class="display mt-6 text-2xl">{{ offer.name }}</h3>
            <p class="mt-2 text-toned">{{ offer.text }}</p>
            <ul class="mt-5 space-y-3">
              <li v-for="one in offer.list" :key="one.name" class="flex items-center gap-3 font-medium text-highlighted"><UIcon :name="one.icon" class="size-5 shrink-0 text-(--person)" />{{ one.name }}</li>
            </ul>
          </div>
        </div>
        <UButton :to="to('work-with-me/')" :label="t.offersLink" color="neutral" size="lg" trailing-icon="i-lucide-arrow-right" class="mt-8" />
      </section>
    </UContainer>

    <section class="overflow-x-clip">
      <UContainer class="flex flex-wrap items-end justify-between gap-4">
        <div><h2 class="display text-4xl sm:text-5xl">{{ t.latest }}</h2><p class="mt-3 max-w-2xl text-lg text-toned">{{ t.blogText }}</p></div>
        <UButton :to="to('blog/')" :label="t.allArticles" variant="link" color="neutral" trailing-icon="i-lucide-arrow-right" class="px-0" />
      </UContainer>
      <ArticleShelf :articles="shelf" />
    </section>

    <UContainer class="space-y-24 py-20 lg:space-y-32 lg:py-28">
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
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ t.match.title }}</h2>
        <p class="mt-5 max-w-2xl text-lg text-toned">{{ t.match.text }}</p>
        <RoleMatch class="mt-10" />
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
h1 { font-weight: 760; letter-spacing: -0.045em; line-height: 0.95; word-spacing: 0.06em; }
h1 span { display: block; width: fit-content; color: var(--ui-text-highlighted); }
.agent { font-family: var(--font-agent); }
/* The person and the three levels: beside the text on a wide screen, under it on a small one. */
.side { text-align: center; margin-bottom: 1.5rem; }
.me { height: 20rem; max-width: 26rem; margin: 0 auto 1rem; }
@media (min-width: 1024px) {
  .side { position: absolute; right: 0; bottom: 0; width: min(44%, 31rem); }
  .me { max-width: none; height: clamp(15rem, 100svh - 26.5rem, 32rem); }
}
</style>
