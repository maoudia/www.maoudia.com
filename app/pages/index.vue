<script setup lang="ts">
const { lang, t, to } = useSite()
const ways = computed(() => method[lang.value])
const tour = useState('tour', () => false)
const { data } = await useArticles()
const shelf = computed(() =>
  (data.value ?? [])
    .filter((article) => langOf(article.path) === lang.value || !article.translation)
    .sort((a, b) => Number(langOf(b.path) === lang.value) - Number(langOf(a.path) === lang.value)),
)
usePageSeo({
  title: t.value.headline.join(' '),
  description: t.value.intro,
  other: lang.value === 'fr' ? '/' : '/fr/',
  home: true,
  markdown: true,
})
</script>

<template>
  <div>
    <section class="hero">
      <UContainer class="lead w-full">
        <h1 class="text-[clamp(3.2rem,8vw,7.2rem)]">
          <span>{{ t.headline[0] }}</span> <span>{{ t.headline[1] }}</span>
          <span class="agent">{{ t.headline[2] }}</span>
        </h1>
        <p class="max-w-lg text-lg lg:mt-6 text-toned">{{ t.intro }}</p>
        <div class="flex flex-wrap gap-3 lg:mt-7">
          <UButton
            :to="to('work-with-me/')"
            :label="t.seeWork"
            size="xl"
            color="neutral"
            trailing-icon="i-lucide-arrow-right"
          />
          <UButton
            :label="t.watch"
            icon="i-lucide-mouse-pointer-2"
            size="xl"
            color="neutral"
            variant="outline"
            @click="tour = true"
          />
        </div>
        <p class="trust flex items-center gap-3 text-sm font-medium text-toned lg:mt-6">
          <span class="flex shrink-0 gap-1.5" aria-hidden="true"
            ><img
              v-for="mark in ['adeo', 'nordnet', 'massa']"
              :key="mark"
              :src="`/images/companies/${mark}.webp`"
              alt=""
              :data-hint="companyName(mark)"
              width="36"
              height="36"
              class="mark size-9" /></span
          >{{ t.trust }}
        </p>
      </UContainer>
      <UContainer class="lead w-full">
        <div class="who relative">
          <div class="side">
            <Portrait eager class="me" />
            <EraSwitch line />
          </div>
        </div>
        <div class="desk-pane pane r-pane max-sm:hidden px-4 py-5 sm:px-7"><LookDesk /></div>
      </UContainer>
    </section>

    <nav class="flex justify-center-safe gap-2 overflow-x-auto px-4 py-3" :aria-label="t.onPage.label">
      <a
        v-for="(name, id) in t.onPage.parts"
        :key="id"
        class="pane pane-press shrink-0 rounded-full px-4 py-1.5 text-sm font-medium"
        :href="`#${id}`"
        >{{ name }}</a
      >
    </nav>

    <UContainer class="space-y-24 py-20 lg:space-y-32 lg:py-28">
      <RecruiterBrief />

      <CareerGames />

      <ValueCycle />

      <ExploreRooms />

      <section id="services" class="scroll-mt-28">
        <h2 class="display text-4xl sm:text-5xl">
          <a class="anchor" href="#services">{{ t.offersTitle }}</a>
        </h2>
        <ServiceFinder />
      </section>
    </UContainer>

    <section id="articles" class="scroll-mt-28 overflow-x-clip">
      <UContainer class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="display text-4xl sm:text-5xl">
            <a class="anchor" href="#articles">{{ t.latest }}</a>
          </h2>
          <p class="mt-3 max-w-2xl text-lg text-toned">{{ t.blogText }}</p>
        </div>
        <UButton
          :to="to('blog/')"
          :label="t.allArticles"
          variant="link"
          color="neutral"
          trailing-icon="i-lucide-arrow-right"
          class="px-0"
        />
      </UContainer>
      <ArticleShelf :articles="shelf" />
    </section>

    <UContainer class="space-y-24 py-20 lg:space-y-32 lg:py-28">
      <section id="proof" class="scroll-mt-28">
        <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 class="display text-4xl sm:text-5xl">
              <a class="anchor" href="#proof">{{ t.proofTitle }}</a>
            </h2>
            <p class="mt-5 text-lg text-toned">{{ t.proofText }}</p>
            <UButton
              to="https://retroboard.maoudia.com"
              target="_blank"
              :label="t.proofLink"
              color="neutral"
              variant="outline"
              size="lg"
              trailing-icon="i-lucide-arrow-up-right"
              class="mt-7"
            />
          </div>
          <div class="retro r-pane rise">
            <img
              src="/images/retroboard-wordmark.svg"
              alt="RetroBoard"
              width="597"
              height="112"
              loading="lazy"
              class="h-9 w-auto sm:h-11"
            /><img
              src="/images/retroboard.webp"
              :alt="t.proofShot"
              width="1280"
              height="800"
              loading="lazy"
              class="mt-6 w-full rounded-(--r-in)"
            />
          </div>
        </div>
        <LazySpecLine hydrate-on-visible class="mt-14" />
      </section>

      <section id="lmkit" class="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="lg:order-2">
          <h2 class="display text-4xl sm:text-5xl">
            <a class="anchor" href="#lmkit">{{ t.lmkitTitle }}</a>
          </h2>
          <p class="mt-5 text-lg text-toned">{{ t.lmkitText }}</p>
          <div class="mt-7 flex flex-wrap gap-3">
            <UButton
              :to="
                lang === 'fr' ? '/fr/blog/des-agents-avec-et-sans-openspec/' : '/blog/agents-with-and-without-openspec/'
              "
              :label="t.lmkitCompare"
              color="neutral"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
            />
            <UButton
              to="https://github.com/maoudia/litertlm-tools"
              target="_blank"
              :label="t.lmkitLink"
              color="neutral"
              variant="outline"
              size="lg"
              icon="i-simple-icons-rust"
              trailing-icon="i-lucide-arrow-up-right"
            />
          </div>
        </div>
        <div class="pane r-pane rise p-2.5">
          <img
            src="/images/lmkit.webp"
            :alt="t.lmkitShot"
            width="2200"
            height="1800"
            loading="lazy"
            class="w-full rounded-(--r-in)"
          />
        </div>
      </section>

      <section id="method" class="scroll-mt-28">
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">
          <a class="anchor" href="#method">{{ ways.title }}</a>
        </h2>
        <p class="mt-5 max-w-2xl text-lg text-toned">{{ ways.text }}</p>
        <LazyMethodLevels hydrate-on-visible class="mt-10" />
        <UButton
          :to="to('software-factory/')"
          :label="t.factoryNav"
          variant="link"
          color="neutral"
          trailing-icon="i-lucide-arrow-right"
          class="mt-6 px-0"
        />
      </section>

      <section id="match" class="scroll-mt-28">
        <h2 class="display max-w-3xl text-4xl sm:text-5xl">
          <a class="anchor" href="#match">{{ t.match.title }}</a>
        </h2>
        <p class="mt-5 max-w-2xl text-lg text-toned">{{ t.match.text }}</p>
        <LazyRoleMatch :hydrate-on-visible="{ rootMargin: '600px' }" class="mt-10" />
      </section>

      <section id="connect" class="scroll-mt-28">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="display text-4xl sm:text-5xl">
            <a class="anchor" href="#connect">{{ t.connectTitle }}</a>
          </h2>
          <UButton
            :to="to('connect/')"
            :label="t.connectLink"
            variant="link"
            color="neutral"
            trailing-icon="i-lucide-arrow-right"
            class="px-0"
          />
        </div>
        <ConnectAgent />
        <div class="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
          <UPageFeature
            v-for="way in t.connect"
            :key="way.name"
            :title="way.name"
            :description="way.text"
            :icon="way.icon"
            orientation="vertical"
            :ui="{ description: 'text-toned' }"
          />
        </div>
      </section>
    </UContainer>
  </div>
</template>

<style scoped>
/* The colors of RetroBoard, day and night. */
.retro {
  padding: clamp(1.25rem, 3vw, 2.25rem);
  background: radial-gradient(120% 90% at 100% 0, #0f766e, transparent 60%), #0b1f1d;
}
.hero {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2.5rem;
  min-height: 100svh;
  margin-top: calc(var(--ui-header-height) * -1);
  padding: calc(var(--ui-header-height) + 3.5vh) 0 1.5rem;
}
h1 {
  font-weight: 760;
  letter-spacing: -0.045em;
  line-height: 0.95;
  word-spacing: 0.06em;
}
h1 span {
  display: block;
  width: fit-content;
  color: var(--ui-text-highlighted);
}
.agent {
  font-family: var(--font-agent);
}
/* The person and the three levels: beside the text on a wide screen, under it on a small one. */
.side {
  text-align: center;
  margin-bottom: 1.5rem;
}
.side :deep(.seg) {
  margin-inline: auto;
}
.me {
  height: 20rem;
  max-width: 26rem;
  margin: 0 auto 1rem;
}
/* On a phone the face comes right after the title. */
@media (max-width: 1023px) {
  .hero {
    min-height: 0;
    justify-content: flex-start;
    gap: 1.5rem;
    padding-inline: 1rem;
  }
  .lead {
    display: contents;
  }
  .who {
    order: 1;
  }
  .lead > p {
    order: 2;
  }
  .lead > .flex {
    order: 3;
  }
  .lead > .trust {
    order: 3;
  }
  .desk-pane {
    order: 4;
  }
  .side {
    margin-bottom: 0;
  }
  .me {
    height: 19rem;
  }
}
@media (min-width: 1024px) {
  .side {
    position: absolute;
    right: 0;
    bottom: 0;
    width: min(44%, 31rem);
  }
  .me {
    max-width: none;
    height: clamp(15rem, 100svh - 26.5rem, 32rem);
  }
}
</style>
