<script setup lang="ts">
// The page that brings the work: a need, what helps, and one clear way to write. The details wait for a click.
const { t, lang, to } = useSite()
const texts = computed(() => work[lang.value])
const way = (path: string) => (path.startsWith('http') ? path : to(path))
</script>

<template>
  <div class="not-prose">
    <section class="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      <div>
        <h1 class="display text-5xl text-balance sm:text-6xl lg:text-7xl">{{ texts.title }}</h1>
        <p class="mt-6 max-w-xl text-lg text-toned">{{ texts.text }}</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <UButton :to="to('hello/')" :label="texts.call" size="xl" color="primary" icon="i-lucide-pen-line" /><UButton
            to="#services"
            :label="texts.see"
            size="xl"
            color="neutral"
            variant="outline"
            trailing-icon="i-lucide-arrow-down"
          />
        </div>
        <p class="mt-7 flex items-center gap-3 text-sm font-medium text-toned">
          <span class="flex shrink-0 gap-1.5"
            ><img
              v-for="mark in ['adeo', 'nordnet', 'massa']"
              :key="mark"
              :src="`/images/companies/${mark}.webp`"
              alt=""
              :data-hint="companyName(mark)"
              width="36"
              height="36"
              class="mark size-9" /></span
          >{{ texts.trust }}
        </p>
      </div>
      <Portrait eager class="h-80 sm:h-104" />
    </section>

    <section class="mt-20 lg:mt-28">
      <h2 class="display text-4xl sm:text-5xl">{{ texts.pickTitle }}</h2>
      <p class="mt-4 max-w-2xl text-lg text-toned">{{ texts.pickText }}</p>
      <ServiceFinder here />
    </section>

    <section id="services" class="mt-20 scroll-mt-28 lg:mt-28">
      <h2 class="display text-4xl sm:text-5xl">{{ texts.offersTitle }}</h2>
      <p class="mt-4 text-lg text-toned">{{ texts.offersText }}</p>
      <div class="mt-10 grid items-start gap-6 lg:grid-cols-3">
        <div v-for="offer in texts.offers" :key="offer.art" class="pane r-pane rise p-5 sm:p-6">
          <OfferArt :kind="offer.art" />
          <h3 class="display mt-5 text-2xl">{{ offer.name }}</h3>
          <p class="mt-2 mb-4 text-toned">{{ offer.text }}</p>
          <!-- One open at a time in each card, so that it stays short. -->
          <details v-for="one in offer.list" :key="one.name" :name="offer.art" class="line">
            <summary>
              <i><UIcon :name="one.icon" /></i><span>{{ one.name }}</span
              ><UIcon name="i-lucide-chevron-down" class="arrow" />
            </summary>
            <div class="pb-5 text-sm">
              <p class="text-toned">{{ one.text }}</p>
              <ul class="mt-3 space-y-2">
                <li v-for="get in one.get" :key="get" class="flex gap-2 text-highlighted">
                  <UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-success" />{{ get }}
                </li>
              </ul>
              <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <UButton
                  :to="helloPath({ need: one.name, lang })"
                  :label="texts.write"
                  icon="i-lucide-pen-line"
                  color="neutral"
                  size="sm"
                /><NuxtLink
                  v-if="one.link"
                  :to="way(one.link.to)"
                  class="font-medium text-highlighted underline decoration-(--ui-border-accented) underline-offset-4"
                  >{{ one.link.name }}</NuxtLink
                >
              </div>
            </div>
          </details>
        </div>
      </div>
    </section>

    <section class="mt-20 lg:mt-28">
      <h2 class="display text-4xl sm:text-5xl">{{ texts.promisesTitle }}</h2>
      <ul class="mt-10 grid gap-6 sm:grid-cols-3">
        <li v-for="(one, i) in texts.promises" :key="one.name" class="promise">
          <AppIcon :blip="{ name: { en: one.name, fr: one.name }, icon: one.icon, ai: i === 1 || undefined }" />
          <h3 class="display mt-4 text-xl">{{ one.name }}</h3>
          <p class="mt-1.5 text-toned">{{ one.text }}</p>
        </li>
      </ul>
    </section>

    <section class="end r-pane mt-20 lg:mt-28">
      <PortraitRing class="ring-photo" />
      <div>
        <h2 class="display text-3xl text-balance sm:text-4xl">{{ texts.endTitle }}</h2>
        <p class="mt-3 max-w-xl text-lg">{{ texts.endText }}</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <UButton :to="to('hello/')" :label="t.contact" size="xl" color="primary" icon="i-lucide-pen-line" /><UButton
            :to="contact"
            external
            :label="texts.mail"
            size="xl"
            color="neutral"
            variant="outline"
            class="light"
            icon="i-lucide-mail"
          /><UButton
            :to="site.linkedin"
            target="_blank"
            label="LinkedIn"
            size="xl"
            color="neutral"
            variant="outline"
            class="light"
            icon="i-simple-icons-linkedin"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.line {
  border-top: 1px solid var(--ui-border);
}
summary {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 0;
  font-weight: 570;
  line-height: 1.3;
  color: var(--ui-text-highlighted);
  cursor: pointer;
  list-style: none;
  border-radius: var(--r-in);
}
summary::-webkit-details-marker {
  display: none;
}
summary:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
summary i {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--tile-r);
  font-size: 1.1rem;
  color: var(--person);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
}
summary span {
  min-width: 0;
  flex: 1;
}
.arrow {
  flex: none;
  transition: rotate 0.25s;
}
[open] .arrow {
  rotate: 180deg;
}
summary:hover span:not(.iconify) {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.promise {
  --size: 3.25rem;
  --x: 0;
  --y: 0;
}
/* The night of the fusion, whatever the hour of the page. */
.end {
  display: grid;
  align-items: center;
  gap: 2rem;
  padding: clamp(1.5rem, 4vw, 3.5rem);
  color: #dbe4f3;
  background:
    radial-gradient(90% 120% at 0 0, #ff6a1355, transparent 55%),
    radial-gradient(90% 120% at 100% 100%, #2b7fff66, transparent 55%), #050b1c;
}
.end h2 {
  color: #fff;
}
.ring-photo {
  position: relative;
  width: min(14rem, 60vw);
}
.end .light {
  color: #fff !important;
  background: #ffffff1f !important;
  box-shadow: inset 0 0 0 1px #ffffff40 !important;
}
.end .light:hover {
  background: #ffffff33 !important;
}
@media (min-width: 768px) {
  .end {
    grid-template-columns: auto 1fr;
    gap: 3.5rem;
  }
  .ring-photo {
    width: 17rem;
  }
}
</style>
