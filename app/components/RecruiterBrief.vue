<script setup lang="ts">
// Everything a recruiter needs in half a minute, in view and without a click. One button copies it for their own tool.
const { t, lang, to } = useSite()
const { data } = await useRoles()
const texts = computed(() => t.value.brief)
const jobs = computed(() =>
  (data.value ?? [])
    .filter((role) => !['board', 'local', 'page', 'office'].includes(role.world))
    .map((role) => ({ ...role, end: role.end ?? undefined }))
    .toReversed(),
)
const STACK = [
  'java',
  'kotlin',
  'spring',
  'rust',
  'kafka',
  'postgresql',
  'kubernetes',
  'google-cloud',
  'terraform',
  'mcp',
]
const copied = ref(false)
async function copy() {
  await navigator.clipboard.writeText(
    [
      `Moncef AOUDIA, ${t.value.role}`,
      texts.value.text,
      '',
      ...texts.value.facts.map((fact) => `${fact.name}${lang.value === 'fr' ? ' :' : ':'} ${fact.value}`),
      '',
      ...jobs.value.map((job) => `${period(job, lang.value)}  ${job.title}, ${job.company}`),
      '',
      ...texts.value.proofs.map((proof) => `${proof.name}${lang.value === 'fr' ? ' :' : ':'} ${proof.text}`),
      `${t.value.strengths.people}${lang.value === 'fr' ? ' :' : ':'} ${t.value.strengths.list.map((one) => one.name.toLowerCase()).join(', ')}`,
      '',
      site.email,
      site.linkedin,
      `${site.url}${to('experience/')}`,
    ].join('\n'),
  )
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}
</script>

<template>
  <section id="brief" class="scroll-mt-28">
    <h2 class="display text-4xl sm:text-5xl">
      <a class="anchor" href="#brief">{{ texts.title }}</a>
    </h2>
    <p class="mt-4 max-w-2xl text-lg text-toned">{{ texts.text }}</p>
    <ul class="mt-10 grid gap-5 lg:grid-cols-3">
      <li v-for="(hat, i) in texts.hats" :key="hat.name" class="hat pane r-pane rise flex flex-col p-6 sm:p-7">
        <div class="flex items-center gap-4 sm:block">
          <AppIcon :blip="{ name: { en: hat.name, fr: hat.name }, icon: hat.icon, ai: i === 1 || undefined }" />
          <h3 class="display text-2xl sm:mt-5 sm:text-3xl">{{ hat.name }}</h3>
        </div>
        <p class="mt-2.5 mb-6 text-toned">{{ hat.text }}</p>
        <p class="mt-auto flex items-center gap-3 border-t border-default pt-5 text-sm font-medium text-highlighted">
          <span class="flex shrink-0 gap-1"
            ><img
              v-for="mark in hat.marks"
              :key="mark"
              :src="`/images/companies/${mark}.webp`"
              alt=""
              :data-hint="companyName(mark)"
              width="36"
              height="36"
              class="mark size-9" /></span
          >{{ hat.proof }}
        </p>
      </li>
    </ul>
    <UButton
      :to="to('hello/')"
      :label="texts.call"
      color="primary"
      size="xl"
      trailing-icon="i-lucide-arrow-right"
      class="mt-7"
    />
    <div class="pane r-pane mt-10 p-5 sm:p-8">
      <dl class="grid grid-cols-2 gap-x-8 gap-y-5 lg:grid-cols-5">
        <div v-for="fact in texts.facts" :key="fact.name">
          <dt class="text-sm text-muted">{{ fact.name }}</dt>
          <dd class="mt-0.5 font-semibold text-highlighted">{{ fact.value }}</dd>
        </div>
      </dl>

      <ol class="road mt-8">
        <li v-for="(job, i) in jobs" :key="job.path" :style="{ '--months': monthsOf([job]), '--i': i }">
          <NuxtLink :to="`${to('experience/')}#${roleId(job.path)}`"
            ><i /><span class="flex gap-1.5"
              ><img
                v-for="mark in companyMarks(job)"
                :key="mark"
                :src="`/images/companies/${mark}.webp`"
                alt=""
                :data-hint="companyName(mark)"
                width="40"
                height="40"
                class="mark size-10" /></span
            ><b>{{ job.title }}</b
            ><span>{{ job.company }}</span
            ><small>{{ period(job, lang) }}</small></NuxtLink
          >
        </li>
      </ol>

      <div class="mt-8 grid gap-8 border-t border-default pt-7 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <p class="text-sm text-muted">{{ texts.changed }}</p>
          <ul class="mt-4 space-y-4">
            <li v-for="proof in texts.proofs" :key="proof.name" class="flex gap-4">
              <img
                :src="`/images/companies/${proof.mark}.webp`"
                alt=""
                :data-hint="companyName(proof.mark)"
                width="40"
                height="40"
                class="mark size-10 shrink-0"
              />
              <div>
                <p class="font-semibold text-highlighted">{{ proof.name }}</p>
                <p class="text-toned">{{ proof.text }}</p>
              </div>
            </li>
          </ul>
        </div>
        <div>
          <p class="text-sm text-muted">{{ t.strengths.people }}</p>
          <ul class="mt-3 mb-6 flex flex-wrap gap-1.5">
            <li v-for="one in t.strengths.list" :key="one.name">
              <UBadge
                :label="one.name"
                :icon="one.icon"
                color="secondary"
                variant="subtle"
                class="tag"
                :data-hint="one.text"
              />
            </li>
          </ul>
          <p class="text-sm text-muted">{{ texts.stack }}</p>
          <ul class="mt-3 flex flex-wrap gap-2">
            <li v-for="name in STACK" :key="name" class="grid size-10 place-items-center mark bg-white">
              <img
                :src="`/images/logos/${name}.svg`"
                :alt="name.replace('-', ' ')"
                :data-hint="name"
                width="30"
                height="30"
                loading="lazy"
              />
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-8 flex flex-wrap gap-3">
        <UButton to="#match" :label="texts.match" icon="i-lucide-scan-search" color="neutral" size="lg" />
        <UButton
          :label="copied ? t.copied : texts.copy"
          :icon="copied ? 'i-lucide-check' : 'i-lucide-clipboard-copy'"
          color="neutral"
          variant="outline"
          size="lg"
          @click="copy"
        />
        <UButton
          :to="to('experience/')"
          :label="texts.full"
          icon="i-lucide-file-text"
          color="neutral"
          variant="outline"
          size="lg"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hat {
  --size: 3.5rem;
  --x: 0;
  --y: 0;
}
.road {
  display: grid;
  gap: 1.1rem;
}
.road a {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 0.9rem;
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--ui-text-toned);
  border-radius: var(--r-in);
}
.road a > :not(i, .flex) {
  grid-column: 2;
}
.road .flex {
  grid-row: span 3;
  align-self: start;
  min-width: 5.4rem;
}
.road b {
  font-size: 1rem;
  color: var(--ui-text-highlighted);
}
.road small {
  font-size: 0.8125rem;
}
.road a:hover b {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.road a:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 4px;
}
.road i {
  display: none;
}
@media (min-width: 1024px) {
  .road {
    display: flex;
    gap: 0.4rem;
  }
  .road li {
    flex: calc(12 + var(--months)) 1 0;
    min-width: 0;
  }
  .road a {
    display: block;
    padding-right: 0.75rem;
  }
  .road a > span,
  .road small,
  .road b {
    display: block;
  }
  .road a > .flex {
    display: flex;
    margin-bottom: 0.6rem;
  }
  .road i {
    display: block;
    height: 0.6rem;
    margin-bottom: 1rem;
    border-radius: 99px;
    background: linear-gradient(
      90deg,
      color-mix(in oklab, var(--person) calc(var(--i) * 25%), var(--agent)),
      color-mix(in oklab, var(--person) calc(var(--i) * 25% + 25%), var(--agent))
    );
  }
}
@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) {
  .road i {
    transform-origin: right;
    animation: lay 0.6s calc((3 - var(--i)) * 0.5s) ease-out both;
  }
  @keyframes lay {
    from {
      transform: scaleX(0);
    }
  }
}
</style>
