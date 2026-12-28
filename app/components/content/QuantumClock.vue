<script setup lang="ts">
// How long a secret must last, against a date nobody knows.
const { lang } = useSite()
const texts = computed(() => securityText[lang.value].quantum)
const now = useState('year', () => new Date().getFullYear())
onMounted(() => {
  now.value = new Date().getFullYear()
})
const years = reactive({ keep: 10, move: 5, date: 10 })
const ranges = { keep: [1, 30], move: [1, 12], date: [3, 25] } as const
const said = computed(() =>
  secretsAtRisk({ keep: years.keep, move: years.move, quantum: now.value + years.date, now: now.value }),
)
const wide = computed(() => Math.max(years.keep + years.move, years.date) + 2)
const share = (n: number) => `${(n / wide.value) * 100}%`
</script>

<template>
  <div class="not-prose pane r-pane my-8 p-5 sm:p-8">
    <div class="grid gap-6 md:grid-cols-3">
      <div v-for="(range, key) in ranges" :key="key">
        <p class="min-h-11 text-sm text-toned">{{ texts[key] }}</p>
        <p class="display mt-1 text-3xl">{{ texts.years(years[key]) }}</p>
        <USlider
          v-model="years[key]"
          :min="range[0]"
          :max="range[1]"
          :color="key === 'date' ? 'primary' : 'secondary'"
          class="mt-3"
          :aria-label="texts[key]"
        />
      </div>
    </div>
    <div class="line" role="img" :aria-label="texts.chart">
      <span class="bar move" :style="{ width: share(years.move) }">{{ texts.moving }}</span><span
        class="bar keep"
        :style="{ left: share(years.move), width: share(years.keep) }"
        >{{ texts.secret }}</span
      >
      <span v-if="said.exposed" class="bar risk" :style="{ left: share(years.date), width: share(said.exposed) }" />
      <span class="mark" :style="{ left: share(years.date) }"
        ><b>{{ texts.arrives }}, {{ now + years.date }}</b></span
      ><small>{{ texts.now }}</small
      ><small class="end" :style="{ left: share(years.keep + years.move) }">{{ said.until }}</small>
    </div>
    <p class="display flex items-center gap-2.5 text-2xl" aria-live="polite">
      <UIcon
        :name="said.exposed ? 'i-lucide-lock-open' : 'i-lucide-lock'"
        :class="said.exposed ? 'text-error' : 'text-success'"
        class="size-6 shrink-0"
      />{{ said.exposed ? texts.risk(said.exposed) : texts.fine }}
    </p>
    <p class="mt-2 text-toned">
      {{ said.exposed ? texts.bad(said.start - now) : texts.good(said.start) }} {{ texts.guess }}
    </p>
  </div>
</template>

<style scoped>
.line {
  position: relative;
  height: 7rem;
  margin: 2.5rem 0 1rem;
}
.bar {
  position: absolute;
  top: 2.2rem;
  left: 0;
  height: 2.2rem;
  padding: 0 0.8rem;
  overflow: hidden;
  line-height: 2.2rem;
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #1a0a00;
  transition:
    left 0.3s,
    width 0.3s;
}
.move {
  border-radius: 99px 0 0 99px;
  background: #ffb27a;
}
.keep {
  border-radius: 0 99px 99px 0;
  background: #ffd9bd;
}
.risk {
  padding: 0;
  border-radius: 0 99px 99px 0;
  background: repeating-linear-gradient(-45deg, #dc2626 0 5px, transparent 5px 11px);
}
.mark {
  position: absolute;
  top: 1.4rem;
  height: 3.8rem;
  border-left: 3px solid var(--agent);
  transition: left 0.3s;
}
.mark b {
  position: absolute;
  bottom: 100%;
  left: 0;
  translate: -50% -0.2rem;
  white-space: nowrap;
  font-size: 0.875rem;
  color: var(--ui-text-highlighted);
}
small {
  position: absolute;
  top: 4.9rem;
  left: 0;
  font-size: 0.8125rem;
  color: var(--ui-text-toned);
}
.end {
  translate: -100% 0;
  transition: left 0.3s;
}
@media (prefers-reduced-motion: reduce) {
  .bar,
  .mark,
  .end {
    transition: none;
  }
}
</style>
