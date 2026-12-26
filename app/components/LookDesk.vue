<script setup lang="ts">
const { t } = useSite()
const { look, set } = useLook()
const d = computed(() => t.value.look)
const bind = <K extends keyof Look>(key: K) => computed({ get: () => look.value[key], set: (value) => set({ [key]: value }) })
const hour = bind('hour'), hue = bind('hue'), depth = bind('depth'), energy = bind('energy')
const clock = computed(() => `${String(Math.floor(hour.value) % 24).padStart(2, '0')}:${String(Math.floor(hour.value % 1 * 60)).padStart(2, '0')}`)
const percent = (value: number) => `${Math.round(value * 100)}%`
/** The dials travel to the new look instead of jumping. */
let frame = 0
function go(to: Look) {
  cancelAnimationFrame(frame)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(to)
  const from = { ...look.value }, start = performance.now()
  const turn = ((to.hour - from.hour + 36) % 24) - 12
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / 900), e = 1 - (1 - p) ** 3
    const mix = (key: 'hue' | 'depth' | 'energy') => from[key] + (to[key] - from[key]) * e
    set(p === 1 ? to : { material: to.material, hour: (from.hour + turn * e + 24) % 24, hue: mix('hue'), depth: mix('depth'), energy: Math.max(0.01, mix('energy')) })
    if (p < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}
const surprise = () => {
  const any = Math.random
  go({ material: materials[Math.floor(any() * 3)]!, hour: any() * 24, hue: any() * 360, depth: 0.2 + any() * 0.8, energy: 0.3 + any() * 0.7 })
}
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <div role="group" :aria-label="d.title" class="desk">
    <div class="flex flex-col items-center gap-3 lg:items-start">
    <div class="well flex shrink-0 rounded-full p-1" role="radiogroup" :aria-label="d.material">
      <button v-for="name in materials" :key="name" type="button" role="radio" :aria-checked="look.material === name" class="swatch" :class="look.material === name && 'on'" @click="set({ material: name })">
        <span class="chip" :class="name" aria-hidden="true" />{{ d.materials[name] }}
      </button>
    </div>
    <div class="flex flex-wrap justify-center gap-1 lg:-ml-2 lg:justify-start">
      <UButton v-for="preset in presets" :key="preset.id" :label="d.presets[preset.id]" size="sm" color="neutral" variant="ghost" @click="go(preset.look)" />
      <UButton :label="d.surprise" size="sm" color="neutral" variant="soft" icon="i-lucide-dices" @click="surprise" />
    </div>
    </div>
    <div class="flex flex-wrap justify-center gap-x-4 gap-y-3 sm:gap-x-6">
      <LookDial v-model="hour" endless :max="24" :step="0.25" :label="d.hour" :value="clock" :icon="isNight(hour) ? 'i-lucide-moon' : 'i-lucide-sun'" tone="oklch(0.76 0.16 68)" />
      <LookDial v-model="hue" endless :max="360" :step="5" :label="d.hue" :value="`${Math.round(hue)}°`" icon="i-lucide-palette" tone="rainbow" />
      <LookDial v-model="depth" :max="1" :step="0.05" :label="d.depth" :value="percent(depth)" icon="i-lucide-layers-2" tone="var(--agent)" />
      <LookDial v-model="energy" :max="1" :step="0.05" :label="d.energy" :value="energy === 0 ? d.still : percent(energy)" icon="i-lucide-activity" tone="oklch(0.68 0.2 5)" />
    </div>
  </div>
</template>

<style scoped>
.desk { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 1rem 2rem; }
@media (min-width: 1024px) { .desk { justify-content: space-between; } }
.swatch { display: flex; align-items: center; gap: 0.45rem; padding: 0.4rem 0.8rem 0.4rem 0.45rem; border-radius: 99px; font-size: 0.8125rem; font-weight: 550; color: var(--ui-text-toned); cursor: pointer; }
.swatch.on { background: var(--ui-bg); color: var(--ui-text-highlighted); box-shadow: 0 1px 3px color-mix(in oklab, var(--shade) 40%, transparent); }
.swatch:focus-visible { outline: 2px solid var(--ui-primary); }
.chip { position: relative; width: 1.5rem; height: 1.5rem; border-radius: 0.45rem; }
.chip.glass::before { content: ''; position: absolute; inset: 0.1rem; rotate: 45deg; border-radius: 0.3rem; background: linear-gradient(135deg, var(--agent), var(--person)); }
.chip.glass::after { content: ''; position: absolute; inset: 0.14rem; border: 1.5px solid #fff; border-radius: 0.38rem; background: #ffffff73; backdrop-filter: blur(2px); }
.chip.soft { width: 1.35rem; height: 1.35rem; margin: 0.075rem; border-radius: 50%; background: var(--ground); box-shadow: 2px 3px 5px color-mix(in oklab, var(--shade) 70%, transparent), -2px -2px 4px var(--lit); }
.chip.matte { width: 1.2rem; height: 1.2rem; margin: 0.075rem 0.2rem 0.2rem 0.075rem; background: var(--ui-bg); box-shadow: inset 0 0 0 1.5px var(--ui-text-highlighted), 3px 3px 0 var(--person); }
</style>
