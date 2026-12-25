<script setup lang="ts">
const { lang } = useSite()
const { still } = useLook()
const d = computed(() => labs[lang.value].order)
const logged = ref(true), step = ref(-1), charges = ref(0), state = ref<'idle' | 'on' | 'off' | 'done'>('idle')
let timer: ReturnType<typeof setTimeout> | undefined
const CHARGE = 2
function run() {
  state.value = 'on'
  timer = setTimeout(() => {
    step.value++
    if (step.value === CHARGE) charges.value++
    if (step.value === d.value.steps.length - 1) state.value = 'done'
    else run()
  }, still() ? 350 : 900)
}
function start() { clearTimeout(timer); step.value = -1; charges.value = 0; run() }
function kill() { clearTimeout(timer); state.value = 'off' }
/** Without the log, the server has forgotten everything and starts from the first step. */
function restart() { if (!logged.value) step.value = -1; run() }
watch(logged, () => { clearTimeout(timer); step.value = -1; charges.value = 0; state.value = 'idle' })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div>
    <ol class="grid gap-3 sm:grid-cols-5">
      <li v-for="(name, i) in d.steps" :key="name" class="step" :class="{ done: i <= step, now: state === 'on' && i === step + 1, dead: state === 'off' }">
        <span class="mark"><UIcon :name="i <= step ? 'i-lucide-check' : ['i-lucide-inbox', 'i-lucide-tags', 'i-lucide-credit-card', 'i-lucide-package', 'i-lucide-mail-check'][i]!" class="size-6" /></span>
        <span class="font-medium text-highlighted">{{ name }}</span>
        <span v-if="i === CHARGE && charges > 1" class="text-sm font-medium text-error">x {{ charges }}</span>
      </li>
    </ol>
    <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
      <UButton v-if="state === 'idle' || state === 'done'" :label="state === 'done' ? d.again : d.start" icon="i-lucide-shopping-cart" color="neutral" size="xl" @click="start" />
      <UButton v-else-if="state === 'on'" :label="d.kill" icon="i-lucide-unplug" color="secondary" variant="outline" size="xl" @click="kill" />
      <UButton v-else :label="d.restart" icon="i-lucide-power" color="neutral" size="xl" @click="restart" />
      <USwitch v-model="logged" :label="d.log" />
    </div>
    <p class="mt-6 min-h-7 text-lg font-medium" :class="state === 'done' && charges > 1 ? 'text-error' : state === 'done' ? 'text-success' : 'text-toned'" aria-live="polite">{{ state === 'done' ? (charges > 1 ? d.twice : d.done) : state === 'off' ? d.down : '' }}</p>
  </div>
</template>

<style scoped>
.step { position: relative; display: flex; align-items: center; gap: 0.75rem; transition: opacity 0.3s; }
@media (min-width: 640px) { .step { flex-direction: column; text-align: center; } .step:not(:first-child)::before { content: ''; position: absolute; top: 1.6rem; right: calc(50% + 2rem); width: calc(100% - 3.2rem); height: 3px; border-radius: 2px; background: var(--ui-border-accented); transition: background 0.4s; } .step.done::before { background: var(--agent); } }
.mark { display: grid; place-items: center; width: 3.4rem; height: 3.4rem; flex: none; border-radius: 50%; color: var(--ui-text-toned); background: var(--ui-bg); box-shadow: inset 0 0 0 2px var(--ui-border-accented); transition: background 0.3s, color 0.3s; }
.done .mark { color: white; background: var(--ui-color-primary-600); box-shadow: none; }
.now .mark { box-shadow: inset 0 0 0 3px var(--person); }
.dead .mark { filter: grayscale(1) brightness(0.8); }
@media (prefers-reduced-motion: no-preference) { .now .mark { animation: beat 0.9s infinite alternate; } @keyframes beat { to { transform: scale(1.1); } } }
</style>
