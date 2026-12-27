<script setup lang="ts">
const { t } = useSite()
const { look, set, travel, surprise, follow } = useLook()
const asleep = useState('guide-asleep', () => false)
const nap = useState('guide-nap', () => false)
const shy = useState('guide-hidden', () => false)
const guide = computed(() => !asleep.value && !shy.value)
/** Symbiose goes to bed, or comes back. */
function call() {
  if (guide.value) nap.value = true
  else asleep.value = shy.value = false
}
const moved = computed(() =>
  (Object.keys(defaultLook) as (keyof Look)[]).some((key) => look.value[key] !== defaultLook[key]),
)
const d = computed(() => t.value.look)
const bind = <K extends keyof Look>(key: K) =>
  computed({ get: () => look.value[key], set: (value) => set({ [key]: value }) })
const hour = bind('hour')
const hue = bind('hue')
const depth = bind('depth')
const energy = bind('energy')
const clock = computed(
  () =>
    `${String(Math.floor(hour.value) % 24).padStart(2, '0')}:${String(Math.floor((hour.value % 1) * 60)).padStart(2, '0')}`,
)
const percent = (value: number) => `${Math.round(value * 100)}%`
</script>

<template>
  <div role="group" :aria-label="d.title" class="desk">
    <!-- One case per material, with its own variants inside. -->
    <div class="cases" role="group" :aria-label="d.material">
      <div v-for="name in materials" :key="name" class="case" :class="look.material === name && 'on'">
        <button type="button" class="swatch" :aria-pressed="look.material === name" @click="set({ material: name })">
          <span class="chip" :class="name" aria-hidden="true" />{{ d.materials[name] }}
        </button>
        <div v-if="look.material === name" class="variants" role="group" :aria-label="d.materials[name]">
          <button
            v-for="one in variantsOf(name)"
            :key="one.id"
            type="button"
            class="variant"
            :class="wears(look, one.look) && 'key'"
            :aria-pressed="wears(look, one.look)"
            @click="travel(one.look)"
          >
            {{ d.variants[one.id] }}
          </button>
          <button
            type="button"
            class="variant ml-auto"
            :aria-label="d.surprise"
            :data-hint="d.surprise"
            @click="surprise()"
          >
            <UIcon name="i-lucide-dices" class="size-4.5" />
          </button>
        </div>
      </div>
    </div>
    <div
      class="flex flex-wrap justify-center gap-x-4 gap-y-3 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-10 sm:gap-x-6"
    >
      <LookDial
        v-model="hour"
        endless
        :max="24"
        :step="0.25"
        :label="d.hour"
        :value="clock"
        :icon="isNight(hour) ? 'i-lucide-moon' : 'i-lucide-sun'"
        tone="oklch(0.76 0.16 68)"
      />
      <LookDial
        v-model="hue"
        endless
        :max="360"
        :step="5"
        :label="d.hue"
        :value="`${Math.round(hue)}°`"
        icon="i-lucide-palette"
        tone="rainbow"
      />
      <LookDial
        v-model="depth"
        :max="1"
        :step="0.05"
        :label="d.depth"
        :value="percent(depth)"
        icon="i-lucide-layers-2"
        tone="var(--agent)"
      />
      <LookDial
        v-model="energy"
        :max="1"
        :step="0.05"
        :label="d.energy"
        :value="energy === 0 ? d.still : percent(energy)"
        icon="i-lucide-activity"
        tone="oklch(0.68 0.2 5)"
      />
    </div>
    <!-- Comfort: the language, what helps to read, and who keeps company. -->
    <div class="ease">
      <LangSwitch named />
      <div class="seg" role="group" :aria-label="d.text">
        <button
          v-for="(size, i) in TEXT_SIZES"
          :key="size"
          type="button"
          class="variant letter"
          :class="look.text === size && 'key'"
          :aria-label="d.sizes[i]"
          :data-hint="d.sizes[i]"
          :aria-pressed="look.text === size"
          :style="{ fontSize: `${0.8 + i * 0.2}rem` }"
          @click="set({ text: size })"
        >
          A
        </button>
      </div>
      <div class="seg" role="group" :aria-label="d.title">
        <button
          type="button"
          class="variant"
          :class="look.real && 'key'"
          :aria-pressed="look.real"
          @click="follow(!look.real)"
        >
          <UIcon name="i-lucide-clock" />{{ d.real }}
        </button>
        <button
          type="button"
          class="variant"
          :class="look.contrast && 'key'"
          :aria-pressed="look.contrast"
          @click="set({ contrast: !look.contrast })"
        >
          <UIcon name="i-lucide-contrast" />{{ d.contrast }}
        </button>
        <button type="button" class="variant" :class="guide && 'key'" :aria-pressed="guide" @click="call()">
          <AgentFace class="w-5!" />{{ d.guide }}
        </button>
      </div>
      <button
        v-if="moved"
        type="button"
        class="variant"
        :aria-label="d.reset"
        :data-hint="d.reset"
        @click="travel({ ...defaultLook })"
      >
        <UIcon name="i-lucide-rotate-ccw" class="size-4.5" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.desk {
  container-type: inline-size;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1rem 2rem;
}
.cases {
  display: flex;
  gap: 0.6rem;
  min-width: 0;
}
.case {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.4rem;
  border-radius: var(--r-in);
  justify-content: center;
  background: var(--chip);
  box-shadow: var(--chip-shadow);
}
.case.on {
  flex: 0 1 30rem;
  background: color-mix(in oklab, var(--ground) 45%, transparent);
  box-shadow:
    inset 0 2px 5px color-mix(in oklab, var(--shade) 30%, transparent),
    inset 0 -1px 1px var(--lit);
}
:global([data-material='matte'] .case.on) {
  box-shadow: inset 0 0 0 1.5px var(--ui-border-accented);
}
.swatch {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.9rem 0.4rem 0.5rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 620;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.on .swatch {
  color: var(--ui-text-highlighted);
  cursor: default;
}
.case:not(.on) .swatch::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--r-in);
}
.case:not(.on):hover .swatch {
  color: var(--ui-text-highlighted);
}
.variants {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem;
}
.variant {
  display: grid;
  place-items: center;
  padding: 0.35rem 0.55rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 570;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.variant:not(.key):hover {
  color: var(--ui-text-highlighted);
  background: color-mix(in oklab, var(--ui-text-highlighted) 9%, transparent);
}
.ease {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem 0.75rem;
  width: 100%;
}
.ease .seg:not(.toggle) {
  display: flex;
  gap: 0.15rem;
  padding: 0.2rem;
}
.ease .variant {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2rem;
  padding-inline: 0.7rem;
}
.letter {
  justify-content: center;
  min-width: 2.2rem;
  font-weight: 680;
  line-height: 1;
}
:is(.swatch, .variant):focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 1px;
}
@container (max-width: 40rem) {
  .cases {
    width: 100%;
    flex-wrap: wrap;
  }
  .case {
    flex: 1;
  }
  .case.on {
    flex: 1 0 100%;
  }
}
.chip {
  position: relative;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.45rem;
}
.chip.glass::before {
  content: '';
  position: absolute;
  inset: 0.1rem;
  rotate: 45deg;
  border-radius: 0.3rem;
  background: linear-gradient(135deg, var(--agent), var(--person));
}
.chip.glass::after {
  content: '';
  position: absolute;
  inset: 0.14rem;
  border: 1.5px solid #fff;
  border-radius: 0.38rem;
  background: #ffffff73;
  backdrop-filter: blur(2px);
}
.chip.soft {
  width: 1.35rem;
  height: 1.35rem;
  margin: 0.075rem;
  border-radius: 50%;
  background: var(--ground);
  box-shadow:
    2px 3px 5px color-mix(in oklab, var(--shade) 70%, transparent),
    -2px -2px 4px var(--lit);
}
.chip.matte {
  width: 1.2rem;
  height: 1.2rem;
  margin: 0.075rem 0.2rem 0.2rem 0.075rem;
  background: var(--ui-bg);
  box-shadow:
    inset 0 0 0 1.5px var(--ui-text-highlighted),
    3px 3px 0 var(--person);
}
</style>
