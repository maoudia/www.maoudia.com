<script setup lang="ts">
// One product, one month. Green is money won, red is money lost, and the sign says it too.
const { lang } = useSite()
const { still } = useLook()
const texts = computed(() => labs[lang.value].price)
const price = ref(PRICE_TODAY)
const cost = ref(62)
const rival = ref(false)
const now = computed(() => sell(price.value, cost.value, rival.value))
const format = computed(() => priceFormat(lang.value))
const today = computed(() => sell(PRICE_TODAY, cost.value, rival.value))
const best = computed(() => bestPrice(cost.value, rival.value))
const verdict = computed(() => judgePrice(price.value, cost.value, best.value))
const gap = computed(() => now.value.profit - today.value.profit)
const unit = computed(() => price.value - cost.value)
const trend = computed(() => {
  if (gap.value < 0) return { color: 'bad', icon: 'i-lucide-trending-down' }
  if (gap.value > 0) return { color: 'ok', icon: 'i-lucide-trending-up' }
  return { color: '', icon: 'i-lucide-equal' }
})
const SIGNS = {
  best: { color: 'text-success', icon: 'i-lucide-circle-check' },
  red: { color: 'text-error', icon: 'i-lucide-triangle-alert' },
  low: { color: 'text-toned', icon: 'i-lucide-move-horizontal' },
  high: { color: 'text-toned', icon: 'i-lucide-move-horizontal' },
}
let frame = 0
/** The button moves the price step by step, so that the eye follows. */
function goToBest() {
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
        <p class="text-sm text-toned">{{ now.profit < 0 ? texts.loss : texts.profit }}</p>
        <p class="display text-4xl tabular-nums sm:text-5xl" :class="now.profit < 0 ? 'text-error!' : 'text-success!'">
          {{ format.euro(now.profit, true) }}
        </p>
      </div>
      <p class="delta" :class="trend.color">
        <UIcon :name="trend.icon" class="size-5" /><span
          ><b class="tabular-nums">{{ format.euro(gap, true) }}</b> {{ texts.versus }}</span
        >
      </p>
    </div>

    <LabsPriceChart class="mt-3 w-full overflow-visible" :price="price" :cost="cost" :rival="rival" :best="best" />

    <div class="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <div class="block font-medium text-highlighted">
        <span class="flex justify-between"
          >{{ texts.price }}<span class="tabular-nums">{{ format.euro(price) }}</span></span
        ><USlider
          v-model="price"
          :min="PRICE_FROM"
          :max="PRICE_TO"
          color="neutral"
          class="mt-3"
          :aria-label="texts.price"
        />
      </div>
      <div class="block font-medium text-highlighted">
        <span class="flex justify-between"
          >{{ texts.cost }}<span class="tabular-nums">{{ format.euro(cost) }}</span></span
        ><USlider v-model="cost" :min="45" :max="85" color="neutral" class="mt-3" :aria-label="texts.cost" />
      </div>
    </div>

    <!-- Where the money of one sale goes. -->
    <p class="mt-6 flex justify-between text-sm text-toned">
      <span>{{ texts.one }}</span><span
        >{{ texts.volume }}{{ lang === 'fr' ? ' :' : ':' }}
        <b class="text-highlighted tabular-nums">{{ format.count(now.volume) }}</b></span
      >
    </p>
    <div class="bar" aria-hidden="true">
      <span class="cost" :style="{ flexGrow: Math.min(cost, price) }">{{ texts.cost }} {{ format.euro(cost) }}</span
      ><span :class="unit < 0 ? 'lost' : 'kept'" :style="{ flexGrow: Math.abs(unit) }">{{
        format.euro(unit, true)
      }}</span>
    </div>
    <div class="mt-5 flex flex-wrap items-center justify-between gap-4">
      <USwitch v-model="rival" :label="texts.rival" /><UButton
        :label="texts.target"
        icon="i-lucide-target"
        color="neutral"
        variant="outline"
        size="sm"
        @click="goToBest"
      />
    </div>
    <p class="mt-4 flex items-center gap-2 font-medium" :class="SIGNS[verdict].color" aria-live="polite">
      <UIcon :name="SIGNS[verdict].icon" class="size-5 shrink-0" />{{ texts[verdict] }}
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
