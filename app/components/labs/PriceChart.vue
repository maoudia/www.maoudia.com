<script setup lang="ts">
// The profit of each price as one curve: green above zero, red below. The big dot is the price of the visitor.
const props = defineProps<{ price: number; cost: number; rival: boolean; best: number }>()
const { lang } = useSite()
const texts = computed(() => labs[lang.value].price)
/** The profit, or the loss, at the edge of the drawing. */
const MOST = 16000
const id = useId()
const format = computed(() => priceFormat(lang.value))
const profitAt = (price: number) => sell(price, props.cost, props.rival).profit
const profit = computed(() => profitAt(props.price))
const x = (price: number) => ((price - PRICE_FROM) / (PRICE_TO - PRICE_FROM)) * 600
const y = (money: number) => 130 - (Math.max(-MOST, Math.min(MOST, money)) / MOST) * 115
const curve = computed(() =>
  pricesToTry.map((price, i) => `${i ? 'L' : 'M'}${x(price).toFixed(1)} ${y(profitAt(price)).toFixed(1)}`).join(''),
)
</script>

<template>
  <svg viewBox="-46 0 656 270" role="img" :aria-label="texts.chart">
    <defs>
      <clipPath :id="`${id}up`"><rect x="0" y="0" width="600" height="130" /></clipPath>
      <clipPath :id="`${id}down`"><rect x="0" y="130" width="600" height="130" /></clipPath>
    </defs>
    <g v-for="line in [MOST / 2, 0, -MOST / 2]" :key="line">
      <path :d="`M0 ${y(line)}H600`" class="rule" :class="!line && 'zero'" />
      <text x="-8" :y="y(line) + 4" text-anchor="end">{{ format.count(line / 1000) }}{{ line ? ' k€' : ' €' }}</text>
    </g>
    <g :clip-path="`url(#${id}up)`">
      <path :d="`${curve}L600 130L0 130Z`" class="win" />
      <path :d="curve" class="curve up" />
    </g>
    <g :clip-path="`url(#${id}down)`">
      <path :d="`${curve}L600 130L0 130Z`" class="lose" />
      <path :d="curve" class="curve down" />
    </g>
    <path :d="`M${x(PRICE_TODAY)} 18V245`" class="today" />
    <text :x="x(PRICE_TODAY)" y="12" text-anchor="middle">{{ texts.today }}</text>
    <circle :cx="x(best)" :cy="y(profitAt(best))" r="7" class="best" />
    <path :d="`M${x(price)} 130V${y(profit)}`" class="stem" :class="profit < 0 ? 'down' : 'up'" />
    <circle :cx="x(price)" :cy="y(profit)" r="12" class="here" :class="profit < 0 ? 'down' : 'up'" />
    <text v-for="value in [50, 75, 100, 125]" :key="value" :x="x(value)" y="264" text-anchor="middle">
      {{ format.euro(value) }}
    </text>
  </svg>
</template>

<style scoped>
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
</style>
