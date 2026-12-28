<script setup lang="ts">
const props = defineProps<{ part: BrandPart }>()
const { lang } = useSite()
const { look, set } = useLook()
const text = computed(() => brandText[lang.value])
const last = ref('')
async function take(hex: string) {
  try {
    await navigator.clipboard.writeText(hex)
  } catch {
    return
  }
  last.value = hex
  setTimeout(() => {
    if (last.value === hex) last.value = ''
  }, 1600)
}
/** Goes to the studio, with the colours of MAIDAF. */
const owner = useState('studio-owner', () => 'moncef')
function toStudio() {
  owner.value = 'maidaf'
  document
    .getElementById('studio')
    ?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
const dials = reactive({ glass: 0.65, soft: 0.65, matte: 0.65 })
</script>

<template>
  <div class="not-prose mt-6">
    <ul v-if="props.part === 'marks'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <MarkCard v-for="one in brand.marks" :key="one.file" :one="one" :colors="brand.colors" ground="duo" />
    </ul>
    <template v-else-if="props.part === 'assistant'">
      <div class="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div class="text-center"><AvatarRoom :label="text.touch" /></div>
        <p class="text-lg text-toned">{{ text.host }}</p>
      </div>
      <ul class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <MarkCard v-for="one in brand.assistant" :key="one.file" :one="one" :colors="brand.colors" ground="duo" />
      </ul>
    </template>
    <template v-else-if="props.part === 'maidaf'">
      <p class="max-w-3xl text-lg text-toned">{{ text.company }}</p>
      <ul class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <MarkCard
          v-for="one in brand.maidaf"
          :key="one.file"
          :one="one"
          :colors="brand.maidafColors"
          :ground="one.file.includes('white') ? '#2433ff' : '#ffffff'"
        />
      </ul>
      <div class="mt-5 flex flex-wrap items-center gap-3">
        <button
          v-for="one in brand.maidafColors"
          :key="one.hex"
          type="button"
          class="drop"
          :style="{ background: one.hex, color: one.ink }"
          @click="take(one.hex)"
        >
          <b>{{ one.name[lang] }}</b><span aria-live="polite">{{
            last === one.hex ? text.copied : one.hex
          }}</span></button
        ><UButton icon="i-lucide-wand-sparkles" :label="text.open" color="neutral" size="lg" @click="toStudio" />
      </div>
    </template>
    <ul v-else-if="props.part === 'colors'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="one in brand.colors" :key="one.hex">
        <button
          type="button"
          class="color r-pane"
          :style="{ background: one.hex, color: one.ink }"
          @click="take(one.hex)"
        >
          <b class="display">{{ one.name[lang] }}</b><span>{{ one.use[lang] }}</span
          ><span class="code"
            ><UIcon :name="last === one.hex ? 'i-lucide-check' : 'i-lucide-copy'" /><span aria-live="polite">{{
              last === one.hex ? text.copied : one.hex
            }}</span></span
          >
        </button>
      </li>
    </ul>
    <ul v-else-if="props.part === 'letters'" class="grid gap-5 lg:grid-cols-3">
      <li v-for="one in brand.letters" :key="one.name" class="pane r-pane p-6 sm:p-7">
        <p class="letters" :style="{ fontFamily: one.family }">{{ text.sample }}</p>
        <h3 class="mt-5 font-semibold text-highlighted">
          <NuxtLink
            :to="one.to"
            target="_blank"
            class="underline decoration-(--ui-border-accented) underline-offset-4"
            >{{ one.name }}</NuxtLink
          >
        </h3>
        <p class="mt-1 text-sm text-toned">{{ one.use[lang] }}</p>
      </li>
    </ul>
    <template v-else-if="props.part === 'materials'">
      <ul class="grid gap-5 lg:grid-cols-3">
        <li v-for="one in brand.materials" :key="one.id">
          <div class="sample" :data-material="one.id">
            <div class="pane r-pane p-6 sm:p-7">
              <div class="flex items-center gap-6">
                <LookDial
                  v-model="dials[one.id]"
                  :material="one.id"
                  :max="1"
                  :step="0.05"
                  :label="one.name[lang]"
                  :value="`${Math.round(dials[one.id] * 100)}%`"
                  icon="i-lucide-sparkles"
                  tone="var(--agent)"
                />
                <p class="flex-1 text-sm text-toned">{{ one.use[lang] }}</p>
              </div>
              <USlider
                v-model="dials[one.id]"
                :min="0"
                :max="1"
                :step="0.05"
                color="primary"
                class="mt-6"
                :aria-label="one.name[lang]"
              /><UButton
                :label="text.apply"
                color="neutral"
                class="mt-6"
                :aria-pressed="look.material === one.id"
                @click="set({ material: one.id })"
              />
            </div>
          </div>
        </li>
      </ul>
      <p class="mt-6 text-toned">{{ text.shape }}</p>
    </template>
    <ul v-else-if="props.part === 'voice'" class="grid gap-5 lg:grid-cols-3">
      <li v-for="one in brand.voice" :key="one.why.en" class="pane r-pane p-6 sm:p-7">
        <h3 class="display text-xl">{{ one.why[lang] }}</h3>
        <p class="mt-5 flex gap-3 text-highlighted">
          <UIcon name="i-lucide-check" class="mt-1 size-5 shrink-0 text-success" /><span
            ><span class="sr-only">{{ text.yes }}: </span>{{ one.yes[lang] }}</span
          >
        </p>
        <p class="mt-3 flex gap-3 text-toned">
          <UIcon name="i-lucide-x" class="mt-1 size-5 shrink-0 text-error" /><span
            ><span class="sr-only">{{ text.no }}: </span><s>{{ one.no[lang] }}</s></span
          >
        </p>
      </li>
    </ul>
    <LazyBrandStudio v-else-if="props.part === 'studio'" hydrate-on-visible />
    <ul v-else class="grid gap-5 lg:grid-cols-2">
      <li v-for="one in brand.motion" :key="one.file[lang]" class="pane r-pane overflow-hidden">
        <video
          :src="one.file[lang]"
          :poster="one.poster[lang]"
          :aria-label="one.name[lang]"
          width="1280"
          height="720"
          controls
          muted
          playsinline
          preload="none"
          class="aspect-video w-full bg-(--ui-color-neutral-950)"
        />
        <div class="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
          <div class="max-w-sm">
            <h3 class="display text-xl">{{ one.name[lang] }}</h3>
            <p class="mt-1.5 text-sm text-toned">{{ one.use[lang] }}</p>
          </div>
          <UButton
            :to="one.file[lang]"
            external
            download
            :label="`${text.download}, MP4`"
            icon="i-lucide-download"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.drop {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 1.1rem;
  border-radius: 99px;
  font-size: 0.875rem;
  box-shadow: inset 0 0 0 1px #0f172a26;
  cursor: pointer;
}
.drop span {
  font-family: var(--font-mono);
}
.drop:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
.color {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  width: 100%;
  min-height: 12rem;
  padding: 1.4rem;
  text-align: left;
  font-size: 0.875rem;
  cursor: pointer;
  box-shadow:
    inset 0 0 0 1px #0f172a1f,
    inset 0 0 0 2px #ffffff26;
  transition: translate 0.3s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.color:hover {
  translate: 0 -4px;
}
.color:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
.color b {
  font-size: 1.5rem;
  color: inherit;
}
.code {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: auto;
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 600;
}
.letters {
  font-size: clamp(1.8rem, 3vw, 2.4rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.02em;
  color: var(--ui-text-highlighted);
}
</style>
