<script setup lang="ts">
// One product, one month. Green is money won, red is money lost, and the sign says it too.
const { lang } = useSite()
const d = computed(() => labs[lang.value].price)
const FROM = 45
const TO = 145
const TODAY = 89
const HIGH = 16000
const LOW = -16000
const price = ref(TODAY)
const cost = ref(62)
const rival = ref(false)
const now = computed(() => sell(price.value, cost.value, rival.value))
const today = computed(() => sell(TODAY, cost.value, rival.value))
const best = computed(() =>
  Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i).reduce((a, b) =>
    sell(b, cost.value, rival.value).profit > sell(a, cost.value, rival.value).profit ? b : a,
  ),
)
const says = computed(() =>
  price.value < cost.value
    ? 'red'
    : Math.abs(price.value - best.value) <= 1
      ? 'best'
      : price.value < best.value
        ? 'low'
        : 'high',
)
const gap = computed(() => now.value.profit - today.value.profit)
const unit = computed(() => price.value - cost.value)
const x = (value: number) => ((value - FROM) / (TO - FROM)) * 600
const y = (profit: number) => 130 - (Math.max(LOW, Math.min(HIGH, profit)) / HIGH) * 115
const curve = computed(() =>
  Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i)
    .map(
      (value, i) =>
        `${i ? 'L' : 'M'}${x(value).toFixed(1)} ${y(sell(value, cost.value, rival.value).profit).toFixed(1)}`,
    )
    .join(''),
)
const format = (value: number, style: Intl.NumberFormatOptions = {}) =>
  new Intl.NumberFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', style).format(value)
const euro = (value: number, signed = false) =>
  format(value, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
    signDisplay: signed ? 'exceptZero' : 'auto',
  })
const id = useId()
/** The button moves the price step by step, so that the eye follows. */
const { still } = useLook()
let frame = 0
function go() {
  cancelAnimationFrame(frame)
  if (still()) {
    price.value = best.value
    return
  }
  const move = () => {
    price.value += Math.sign(best.value - price.value)
    if (price.value !== best.value) frame = requestAnimationFrame(move)
  }
  if (price.value !== best.value) move()
}
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <p class="text-sm text-toned">{{ now.profit < 0 ? d.loss : d.profit }}</p>
        <p class="display text-4xl tabular-nums sm:text-5xl" :class="now.profit < 0 ? 'text-error!' : 'text-success!'">
          {{ euro(now.profit, true) }}
        </p>
      </div>
      <p class="delta" :class="gap < 0 ? 'bad' : gap > 0 && 'ok'">
        <UIcon
          :name="gap < 0 ? 'i-lucide-trending-down' : gap > 0 ? 'i-lucide-trending-up' : 'i-lucide-equal'"
          class="size-5"
        /><span
          ><b class="tabular-nums">{{ euro(gap, true) }}</b> {{ d.versus }}</span
        >
      </p>
    </div>

    <svg viewBox="-46 0 656 270" class="mt-3 w-full overflow-visible" role="img" :aria-label="d.chart">
      <defs>
        <clipPath :id="`${id}up`"><rect x="0" y="0" width="600" height="130" /></clipPath>
        <clipPath :id="`${id}down`"><rect x="0" y="130" width="600" height="130" /></clipPath>
      </defs>
      <g v-for="line in [HIGH / 2, 0, LOW / 2]" :key="line">
        <path :d="`M0 ${y(line)}H600`" class="rule" :class="!line && 'zero'" />
        <text x="-8" :y="y(line) + 4" text-anchor="end">{{ format(line / 1000) }}{{ line ? ' k€' : ' €' }}</text>
      </g>
      <g :clip-path="`url(#${id}up)`">
        <path :d="`${curve}L600 130L0 130Z`" class="win" />
        <path :d="curve" class="curve up" />
      </g>
      <g :clip-path="`url(#${id}down)`">
        <path :d="`${curve}L600 130L0 130Z`" class="lose" />
        <path :d="curve" class="curve down" />
      </g>
      <path :d="`M${x(TODAY)} 18V245`" class="today" />
      <text :x="x(TODAY)" y="12" text-anchor="middle">{{ d.today }}</text>
      <circle :cx="x(best)" :cy="y(sell(best, cost, rival).profit)" r="7" class="best" />
      <path :d="`M${x(price)} 130V${y(now.profit)}`" class="stem" :class="now.profit < 0 ? 'down' : 'up'" />
      <circle :cx="x(price)" :cy="y(now.profit)" r="12" class="here" :class="now.profit < 0 ? 'down' : 'up'" />
      <text v-for="value in [50, 75, 100, 125]" :key="value" :x="x(value)" y="264" text-anchor="middle">
        {{ euro(value) }}
      </text>
    </svg>

    <div class="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <label class="block font-medium text-highlighted"
        ><span class="flex justify-between"
          >{{ d.price }}<span class="tabular-nums">{{ euro(price) }}</span></span
        ><USlider v-model="price" :min="FROM" :max="TO" color="neutral" class="mt-3" :aria-label="d.price"
      /></label>
      <label class="block font-medium text-highlighted"
        ><span class="flex justify-between"
          >{{ d.cost }}<span class="tabular-nums">{{ euro(cost) }}</span></span
        ><USlider v-model="cost" :min="45" :max="85" color="neutral" class="mt-3" :aria-label="d.cost"
      /></label>
    </div>

    <!-- Where the money of one sale goes. -->
    <p class="mt-6 flex justify-between text-sm text-toned">
      <span>{{ d.one }}</span><span
        >{{ d.volume }}{{ lang === 'fr' ? ' :' : ':' }}
        <b class="text-highlighted tabular-nums">{{ format(now.volume) }}</b></span
      >
    </p>
    <div class="bar" aria-hidden="true">
      <span class="cost" :style="{ flexGrow: Math.min(cost, price) }">{{ d.cost }} {{ euro(cost) }}</span
      ><span :class="unit < 0 ? 'lost' : 'kept'" :style="{ flexGrow: Math.abs(unit) }">{{ euro(unit, true) }}</span>
    </div>
    <div class="mt-5 flex flex-wrap items-center justify-between gap-4">
      <USwitch v-model="rival" :label="d.rival" /><UButton
        :label="d.target"
        icon="i-lucide-target"
        color="neutral"
        variant="outline"
        size="sm"
        @click="go"
      />
    </div>
    <p
      class="mt-4 flex items-center gap-2 font-medium"
      :class="says === 'best' ? 'text-success' : says === 'red' ? 'text-error' : 'text-toned'"
      aria-live="polite"
    >
      <UIcon
        :name="
          says === 'best'
            ? 'i-lucide-circle-check'
            : says === 'red'
              ? 'i-lucide-triangle-alert'
              : 'i-lucide-move-horizontal'
        "
        class="size-5 shrink-0"
      />{{ d[says] }}
    </p>
  </div>
</template>

<style scoped>
.delta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 99px;
  font-size: 0.875rem;
  color: var(--ui-text-highlighted);
  background: var(--ui-bg);
}
.delta.ok {
  color: var(--ui-success);
}
.delta.bad {
  color: var(--ui-error);
}
text {
  font-size: 13px;
  fill: var(--ui-text-toned);
}
@media (max-width: 639px) {
  text {
    font-size: 20px;
  }
}
.rule {
  stroke: var(--ui-border);
  stroke-width: 1;
}
.zero {
  stroke: var(--ui-text-muted);
  stroke-width: 1.5;
}
.curve {
  fill: none;
  stroke-width: 4;
  stroke-linejoin: round;
  transition: d 0.35s;
}
.up {
  stroke: var(--ui-success);
}
.down {
  stroke: var(--ui-error);
}
.win {
  fill: color-mix(in oklab, var(--ui-success) 20%, transparent);
  transition: d 0.35s;
}
.lose {
  fill: color-mix(in oklab, var(--ui-error) 20%, transparent);
  transition: d 0.35s;
}
.today {
  stroke: var(--ui-text-dimmed);
  stroke-width: 1.5;
  stroke-dasharray: 3 5;
}
.best {
  fill: var(--ui-bg);
  stroke: var(--ui-success);
  stroke-width: 3;
}
.stem {
  stroke-width: 3;
  stroke-dasharray: 4 5;
}
.here {
  stroke: var(--ui-bg);
  stroke-width: 4;
}
.here.up {
  fill: var(--ui-success);
}
.here.down {
  fill: var(--ui-error);
}
.bar {
  display: flex;
  gap: 3px;
  height: 2.6rem;
  margin-top: 0.5rem;
  font-size: 0.875rem;
  font-weight: 620;
}
.bar span {
  display: grid;
  place-items: center;
  flex-basis: 3.6rem;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  border-radius: 99px;
  transition: flex-grow 0.2s;
}
.cost {
  color: var(--ui-text-highlighted);
  background: var(--ui-bg-accented);
}
.kept {
  color: #fff;
  background: var(--ui-color-success-700);
}
.lost {
  color: #fff;
  background: var(--ui-color-error-600);
}
</style>
