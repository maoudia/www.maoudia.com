<script setup lang="ts">
const { lang } = useSite()
const d = computed(() => labs[lang.value].payment)
const keyed = ref(false), log = ref<('charged' | 'same')[]>([])
const charges = computed(() => log.value.filter((one) => one === 'charged').length)
const pay = () => { if (log.value.length < 6) log.value.push(keyed.value && charges.value ? 'same' : 'charged') }
watch(keyed, () => { log.value = [] })
const total = computed(() => new Intl.NumberFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(charges.value * 59))
</script>

<template>
  <div class="grid gap-8 sm:grid-cols-[15rem_minmax(0,1fr)]">
    <div>
      <div class="well r-pane p-5 text-center">
        <p class="text-sm text-muted">{{ d.total }}</p>
        <p class="display mt-1 text-4xl" :class="charges > 1 && 'text-error!'">{{ total }}</p>
        <UButton :label="d.pay" color="neutral" size="xl" block class="mt-5" @click="pay" />
      </div>
      <USwitch v-model="keyed" :label="d.key" class="mt-5" />
      <UButton v-if="log.length" :label="d.reset" icon="i-lucide-rotate-ccw" color="neutral" variant="ghost" size="sm" class="mt-3 -ml-2" @click="log = []" />
    </div>
    <div aria-live="polite">
      <p class="font-medium" :class="charges > 1 ? 'text-error' : 'text-highlighted'">{{ charges > 1 ? d.twice(charges) : charges ? d.once : d.wait }}</p>
      <TransitionGroup tag="ol" name="line" class="mt-3 space-y-2">
        <li v-for="(one, i) in log" :key="i" class="flex items-center gap-3 text-toned">
          <UIcon :name="one === 'same' ? 'i-lucide-key-round' : 'i-lucide-credit-card'" class="size-5 shrink-0" :class="one === 'same' ? 'text-success' : i ? 'text-error' : 'text-highlighted'" />
          <span>{{ d[one] }}<span v-if="i === 0" class="block text-sm text-muted">{{ d.lost }}</span></span>
        </li>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.line-enter-active { transition: all 0.35s cubic-bezier(0.2, 1.3, 0.4, 1); }
.line-enter-from { opacity: 0; transform: translateX(-1.5rem); }
</style>
