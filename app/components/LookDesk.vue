<script setup lang="ts">
const { t } = useSite()
const { look, set, travel, surprise, follow } = useLook()
const { there, call } = useGuideState()
const moved = computed(() =>
  (Object.keys(defaultLook) as (keyof Look)[]).some((key) => look.value[key] !== defaultLook[key]),
)
const words = computed(() => t.value.look)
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

// One dial per material, with its own moods. Each material keeps the one that was chosen for it.
const PICKED = 'look-moods'
const picked = useState<Partial<Record<Look['material'], number>>>('moods', () => ({}))
onMounted(() => Object.assign(picked.value, savedJson(PICKED) as object | null))
// Only a change of the variant worn: while a look travels, the old one must not take back the place of the chosen one.
watch(
  () => `${look.value.material}:${variantsOf(look.value.material).findIndex((one) => wears(look.value, one.look))}`,
  (now) => {
    const [material, worn] = now.split(':') as [Look['material'], string]
    if (Number(worn) >= 0) picked.value[material] = Number(worn)
  },
)
const moods = computed(() =>
  materials.map((material) => {
    const list = variantsOf(material)
    const at = Math.min(list.length - 1, Math.max(0, Math.trunc(Number(picked.value[material]) || 0)))
    return { material, list, at }
  }),
)
function choose(material: Look['material'], at: number) {
  picked.value[material] = at
  saveText(PICKED, JSON.stringify(picked.value))
  travel(variantsOf(material)[at]!.look)
}
</script>

<template>
  <div role="group" :aria-label="words.title" class="desk">
    <div class="moods" role="group" :aria-label="words.material">
      <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -- a press anywhere on the dial is a shortcut of the hand: the keyboard has the button with the name, whose click comes here. -->
      <div
        v-for="mood in moods"
        :key="mood.material"
        class="mood"
        :class="look.material === mood.material && 'on'"
        @click="choose(mood.material, mood.at)"
      >
        <LookDial
          :model-value="mood.at"
          snap
          :max="mood.list.length - 1"
          :step="1"
          :material="mood.material"
          :label="words.materials[mood.material]"
          :value="words.variants[mood.list[mood.at]!.id]"
          @update:model-value="(at: number) => choose(mood.material, at)"
        >
          <template #label
            ><button type="button" class="name" :aria-pressed="look.material === mood.material">
              {{ words.materials[mood.material] }}
            </button></template
          >
        </LookDial>
      </div>
      <button
        type="button"
        class="variant self-center"
        :aria-label="words.surprise"
        :data-hint="words.surprise"
        @click="surprise()"
      >
        <UIcon name="i-lucide-dices" class="size-4.5" />
      </button>
    </div>
    <div
      class="flex flex-wrap justify-center gap-x-4 gap-y-3 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-10 sm:gap-x-6"
    >
      <LookDial
        v-model="hour"
        endless
        :max="24"
        :step="0.25"
        :label="words.hour"
        :value="clock"
        :icon="isNight(hour) ? 'i-lucide-moon' : 'i-lucide-sun'"
        tone="oklch(0.76 0.16 68)"
      />
      <LookDial
        v-model="hue"
        endless
        :max="360"
        :step="5"
        :label="words.hue"
        :value="`${Math.round(hue)}°`"
        icon="i-lucide-palette"
        tone="rainbow"
      />
      <LookDial
        v-model="depth"
        :max="1"
        :step="0.05"
        :label="words.depth"
        :value="percent(depth)"
        icon="i-lucide-layers-2"
        tone="var(--agent)"
      />
      <LookDial
        v-model="energy"
        :max="1"
        :step="0.05"
        :label="words.energy"
        :value="energy === 0 ? words.still : percent(energy)"
        icon="i-lucide-activity"
        tone="oklch(0.68 0.2 5)"
      />
    </div>
    <!-- Comfort: the language, what helps to read, and who keeps company. -->
    <div class="ease">
      <LangSwitch named />
      <div class="seg" role="group" :aria-label="words.text">
        <button
          v-for="(size, i) in TEXT_SIZES"
          :key="size"
          type="button"
          class="variant letter"
          :class="look.text === size && 'key'"
          :aria-label="words.sizes[i]"
          :data-hint="words.sizes[i]"
          :aria-pressed="look.text === size"
          :style="{ fontSize: `${0.8 + i * 0.2}rem` }"
          @click="set({ text: size })"
        >
          A
        </button>
      </div>
      <div class="seg" role="group" :aria-label="words.title">
        <button
          type="button"
          class="variant"
          :class="look.real && 'key'"
          :aria-pressed="look.real"
          @click="follow(!look.real)"
        >
          <UIcon name="i-lucide-clock" />{{ words.real }}
        </button>
        <button
          type="button"
          class="variant"
          :class="look.contrast && 'key'"
          :aria-pressed="look.contrast"
          @click="set({ contrast: !look.contrast })"
        >
          <UIcon name="i-lucide-contrast" />{{ words.contrast }}
        </button>
        <button type="button" class="variant" :class="there && 'key'" :aria-pressed="there" @click="call">
          <AgentFace class="w-5!" />{{ words.guide }}
        </button>
      </div>
      <button
        v-if="moved"
        type="button"
        class="variant"
        :aria-label="words.reset"
        :data-hint="words.reset"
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
.moods {
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 0.5rem;
  width: 100%;
}
@container (max-width: 18rem) {
  .moods {
    flex-wrap: wrap;
  }
}
.mood {
  padding: 0.6rem 0.75rem;
  border-radius: var(--r-in);
  cursor: pointer;
}
.mood.on {
  background: color-mix(in oklab, var(--ground) 45%, transparent);
  box-shadow:
    inset 0 2px 5px color-mix(in oklab, var(--shade) 30%, transparent),
    inset 0 -1px 1px var(--lit);
}
:global([data-material='matte'] .mood.on) {
  box-shadow: inset 0 0 0 1.5px var(--ui-border-accented);
}
.name {
  border-radius: 99px;
  padding: 0.1rem 0.6rem;
  font-size: 0.8125rem;
  font-weight: 620;
  color: var(--ui-text-highlighted);
  cursor: pointer;
}
.on .name {
  background: var(--ui-text-highlighted);
  color: var(--ui-bg);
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
:is(.name, .variant):focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 1px;
}
</style>
