<script setup lang="ts">
// The light and the material of the studio, which do not change the ones of the site.
const light = defineModel<Look>({ required: true })
const { lang, t } = useSite()
const title = computed(() => studioText[lang.value].look)
const names = computed(() => Object.fromEntries(materials.map((name) => [name, t.value.look.materials[name]])))
const material = computed({
  get: () => light.value.material,
  set: (name: Look['material']) => set({ material: name }),
})
function set(part: Partial<Look>) {
  light.value = { ...light.value, ...part }
}
function clock(hour: number) {
  const two = (value: number) => String(value).padStart(2, '0')
  return `${two(Math.floor(hour) % 24)}:${two(Math.floor((hour % 1) * 60))}`
}
const dials = computed(() => [
  {
    key: 'hour' as const,
    max: 24,
    step: 0.25,
    icon: isNight(light.value.hour) ? 'i-lucide-moon' : 'i-lucide-sun',
    tone: 'oklch(0.76 0.16 68)',
    value: clock(light.value.hour),
  },
  {
    key: 'hue' as const,
    max: 360,
    step: 5,
    icon: 'i-lucide-palette',
    tone: 'rainbow',
    value: `${Math.round(light.value.hue)}°`,
  },
])
</script>

<template>
  <section class="pane r-pane card">
    <h3>{{ title }}</h3>
    <!-- The buttons wear the material they choose, whatever the site wears. -->
    <div class="flex flex-wrap items-center justify-between gap-5" :data-material="light.material">
      <div>
        <BrandSegments v-model="material" :label="t.look.material" :names="names" class="w-fit" />
        <div class="chips mt-3" role="group" :aria-label="t.look.materials[light.material]">
          <BrandChip
            v-for="variant in variantsOf(light.material)"
            :key="variant.id"
            :on="wears(light, variant.look)"
            @pick="set(variant.look)"
            >{{ t.look.variants[variant.id] }}</BrandChip
          >
        </div>
      </div>
      <div class="flex gap-5">
        <LookDial
          v-for="dial in dials"
          :key="dial.key"
          :material="light.material"
          :model-value="light[dial.key]"
          endless
          :max="dial.max"
          :step="dial.step"
          :label="t.look[dial.key]"
          :value="dial.value"
          :icon="dial.icon"
          :tone="dial.tone"
          @update:model-value="set({ [dial.key]: $event })"
        />
      </div>
    </div>
  </section>
</template>
