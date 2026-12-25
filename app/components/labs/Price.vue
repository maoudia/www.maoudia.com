<script setup lang="ts">
const { lang } = useSite()
const d = computed(() => labs[lang.value].price)
const price = ref(17), cost = ref(12)
const FROM = 12, TO = 48
const now = computed(() => sell(price.value, cost.value))
const best = computed(() => Array.from({ length: (TO - FROM) * 2 + 1 }, (_, i) => FROM + i / 2).reduce((a, b) => sell(b, cost.value).profit > sell(a, cost.value).profit ? b : a))
const x = (value: number) => (value - FROM) / (TO - FROM) * 600
const top = 9500, y = (profit: number) => 190 - Math.max(-0.15, profit / top) * 165
const curve = computed(() => Array.from({ length: 73 }, (_, i) => FROM + i / 2).map((value, i) => `${i ? 'L' : 'M'}${x(value).toFixed(1)} ${y(sell(value, cost.value).profit).toFixed(1)}`).join(''))
const says = computed(() => Math.abs(price.value - best.value) <= 1 ? 'best' : price.value < best.value ? 'low' : 'high')
const format = (value: number, style: Intl.NumberFormatOptions) => new Intl.NumberFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', style).format(value)
const euro = (value: number) => format(value, { style: 'currency', currency: 'EUR', maximumFractionDigits: value % 1 ? 2 : 0 })
</script>

<template>
  <div>
    <svg viewBox="-12 0 624 215" class="w-full" role="img" :aria-label="d.chart">
      <path :d="`${curve}L600 190L0 190Z`" fill="var(--agent-soft)" /><path :d="curve" fill="none" stroke="var(--agent)" stroke-width="4" stroke-linejoin="round" />
      <path d="M0 190H600" stroke="var(--ui-border-accented)" stroke-width="2" />
      <path :d="`M${x(price)} ${y(now.profit)}V190`" stroke="var(--person)" stroke-width="2.5" stroke-dasharray="5 6" /><circle :cx="x(price)" :cy="y(now.profit)" r="11" fill="var(--person)" stroke="var(--ui-bg)" stroke-width="3" />
    </svg>
    <div class="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <label class="block font-medium text-highlighted"><span class="flex justify-between">{{ d.price }}<span>{{ euro(price) }}</span></span><USlider v-model="price" :min="FROM" :max="TO" :step="0.5" color="neutral" class="mt-3" :aria-label="d.price" /></label>
      <label class="block font-medium text-highlighted"><span class="flex justify-between">{{ d.cost }}<span>{{ euro(cost) }}</span></span><USlider v-model="cost" :min="6" :max="20" color="neutral" class="mt-3" :aria-label="d.cost" /></label>
    </div>
    <dl class="mt-6 grid grid-cols-3 gap-3">
      <div v-for="one in [{ name: d.margin, value: format(now.margin, { style: 'percent' }) }, { name: d.volume, value: format(now.volume, {}) }, { name: d.profit, value: euro(now.profit) }]" :key="one.name"><dt class="text-sm text-muted">{{ one.name }}</dt><dd class="display text-2xl sm:text-3xl">{{ one.value }}</dd></div>
    </dl>
    <p class="mt-4 flex items-center gap-2 text-toned" aria-live="polite"><UIcon :name="says === 'best' ? 'i-lucide-circle-check' : 'i-lucide-move-horizontal'" class="size-5 shrink-0" :class="says === 'best' && 'text-success'" />{{ d[says] }}</p>
  </div>
</template>
