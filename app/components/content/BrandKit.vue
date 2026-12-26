<script setup lang="ts">
const props = defineProps<{ part: BrandPart }>()
const { lang } = useSite()
const { look, set } = useLook()
const d = computed(() => brandText[lang.value])
const last = ref('')
async function take(hex: string) { try { await navigator.clipboard.writeText(hex) } catch { return } last.value = hex; setTimeout(() => { if (last.value === hex) last.value = '' }, 1600) }
/** Goes to the studio, with the colours of MAIDAF. */
const owner = useState('studio-owner', () => 'moncef')
function toStudio() { owner.value = 'maidaf'; document.getElementById('studio')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
const dials = reactive({ glass: 0.65, soft: 0.65, matte: 0.65 })
</script>

<template>
  <div class="not-prose mt-6">
    <ul v-if="props.part === 'marks'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="(one, i) in brand.marks" :key="one.file" class="pane r-pane flex flex-col overflow-hidden"><div class="stage" :class="`s${i}`"><img :src="one.file" :alt="one.name[lang]" loading="lazy"></div><div class="flex flex-1 flex-col p-5"><h3 class="display text-xl">{{ one.name[lang] }}</h3><p class="mt-1.5 mb-4 text-sm text-toned">{{ one.use[lang] }}</p><UButton :to="one.file" external download :label="`${d.download}, ${one.type}`" icon="i-lucide-download" color="neutral" variant="outline" size="sm" class="mt-auto w-fit" /></div></li>
    </ul>
    <div v-else-if="props.part === 'assistant'" class="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div class="text-center"><Avatar3d :label="d.touch" class="mx-auto w-full max-w-80" /></div>
      <div>
        <p class="text-lg text-toned">{{ d.host }}</p>
        <ul class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3"><li v-for="one in brand.assistant" :key="one.file"><a :href="one.file" download class="pane pane-press r-pane face"><img :src="one.file.replace('.png', '.webp')" alt="" width="360" height="403" loading="lazy"><b>{{ one.name[lang] }}<UIcon name="i-lucide-download" /></b><span>{{ one.use[lang] }}</span></a></li></ul>
      </div>
    </div>
    <template v-else-if="props.part === 'maidaf'">
      <p class="max-w-3xl text-lg text-toned">{{ d.company }}</p>
      <ul class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><li v-for="one in brand.maidaf" :key="one.file" class="pane r-pane flex flex-col overflow-hidden"><div class="stage" :class="one.file.includes('white') ? 'dark-stage' : 'light-stage'"><img :src="one.file" :alt="one.name[lang]" loading="lazy"></div><div class="flex flex-1 flex-col p-5"><h3 class="display text-xl">{{ one.name[lang] }}</h3><p class="mt-1.5 mb-4 text-sm text-toned">{{ one.use[lang] }}</p><UButton :to="one.file" external download :label="`${d.download}, ${one.type}`" icon="i-lucide-download" color="neutral" variant="outline" size="sm" class="mt-auto w-fit" /></div></li></ul>
      <div class="mt-5 flex flex-wrap items-center gap-3"><button v-for="one in brand.maidafColors" :key="one.hex" type="button" class="drop" :style="{ background: one.hex, color: one.ink }" @click="take(one.hex)"><b>{{ one.name[lang] }}</b><span aria-live="polite">{{ last === one.hex ? d.copied : one.hex }}</span></button><UButton icon="i-lucide-wand-sparkles" :label="d.open" color="neutral" size="lg" @click="toStudio" /></div>
    </template>
    <ul v-else-if="props.part === 'colors'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="one in brand.colors" :key="one.hex"><button type="button" class="color r-pane" :style="{ background: one.hex, color: one.ink }" @click="take(one.hex)"><b class="display">{{ one.name[lang] }}</b><span>{{ one.use[lang] }}</span><span class="code"><UIcon :name="last === one.hex ? 'i-lucide-check' : 'i-lucide-copy'" /><span aria-live="polite">{{ last === one.hex ? d.copied : one.hex }}</span></span></button></li>
    </ul>
    <ul v-else-if="props.part === 'letters'" class="grid gap-5 lg:grid-cols-3">
      <li v-for="one in brand.letters" :key="one.name" class="pane r-pane p-6 sm:p-7"><p class="letters" :style="{ fontFamily: one.family }">{{ d.sample }}</p><h3 class="mt-5 font-semibold text-highlighted"><NuxtLink :to="one.to" target="_blank" class="underline decoration-(--ui-border-accented) underline-offset-4">{{ one.name }}</NuxtLink></h3><p class="mt-1 text-sm text-toned">{{ one.use[lang] }}</p></li>
    </ul>
    <template v-else-if="props.part === 'materials'">
      <ul class="grid gap-5 lg:grid-cols-3">
        <li v-for="one in brand.materials" :key="one.id"><div class="sample" :data-material="one.id"><div class="pane r-pane p-6 sm:p-7"><div class="flex items-center gap-6"><LookDial v-model="dials[one.id]" :material="one.id" :max="1" :step="0.05" :label="one.name[lang]" :value="`${Math.round(dials[one.id] * 100)}%`" icon="i-lucide-sparkles" tone="var(--agent)" /><p class="flex-1 text-sm text-toned">{{ one.use[lang] }}</p></div><USlider v-model="dials[one.id]" :min="0" :max="1" :step="0.05" color="primary" class="mt-6" :aria-label="one.name[lang]" /><UButton :label="d.apply" color="neutral" class="mt-6" :aria-pressed="look.material === one.id" @click="set({ material: one.id })" /></div></div></li>
      </ul>
      <p class="mt-6 text-toned">{{ d.shape }}</p>
    </template>
    <ul v-else-if="props.part === 'voice'" class="grid gap-5 lg:grid-cols-3">
      <li v-for="one in brand.voice" :key="one.why.en" class="pane r-pane p-6 sm:p-7"><h3 class="display text-xl">{{ one.why[lang] }}</h3><p class="mt-5 flex gap-3 text-highlighted"><UIcon name="i-lucide-check" class="mt-1 size-5 shrink-0 text-success" /><span><span class="sr-only">{{ d.yes }}: </span>{{ one.yes[lang] }}</span></p><p class="mt-3 flex gap-3 text-toned"><UIcon name="i-lucide-x" class="mt-1 size-5 shrink-0 text-error" /><span><span class="sr-only">{{ d.no }}: </span><s>{{ one.no[lang] }}</s></span></p></li>
    </ul>
    <LazyBrandStudio v-else-if="props.part === 'studio'" hydrate-on-visible />
    <ul v-else class="grid gap-5 lg:grid-cols-2">
      <li v-for="one in brand.motion" :key="one.file" class="pane r-pane overflow-hidden"><video :src="one.file" :poster="one.poster" :aria-label="one.name[lang]" width="1280" height="720" controls muted playsinline preload="none" class="aspect-video w-full bg-(--ui-color-neutral-950)" /><div class="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6"><div class="max-w-sm"><h3 class="display text-xl">{{ one.name[lang] }}</h3><p class="mt-1.5 text-sm text-toned">{{ one.use[lang] }}</p></div><UButton :to="one.file" external download :label="`${d.download}, MP4`" icon="i-lucide-download" color="neutral" variant="outline" size="sm" /></div></li>
    </ul>
  </div>
</template>

<style scoped>
.face { display: block; height: 100%; padding: 0.9rem 1rem 1.1rem; font-size: 0.8125rem; line-height: 1.4; color: var(--ui-text-toned); } .face img { width: 100%; max-width: 8.5rem; height: auto; margin: 0 auto; } .face b { display: flex; align-items: center; justify-content: space-between; margin: 0.5rem 0 0.2rem; font-size: 1rem; color: var(--ui-text-highlighted); } .face:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 3px; }
.stage { display: grid; place-items: center; height: 11.5rem; background: linear-gradient(140deg, var(--person-soft), var(--agent-soft)); }
.light-stage { background: #f4f5ff; } .dark-stage { background: #2433ff; }
.drop { display: flex; align-items: center; gap: 0.7rem; padding: 0.6rem 1.1rem; border-radius: 99px; font-size: 0.875rem; box-shadow: inset 0 0 0 1px #0f172a26; cursor: pointer; } .drop span { font-family: var(--font-mono); } .drop:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 3px; }
.stage img { max-width: 62%; max-height: 7.75rem; } .s2 img { align-self: end; max-height: 10.5rem; }
.color { display: flex; flex-direction: column; gap: 0.3rem; width: 100%; min-height: 12rem; padding: 1.4rem; text-align: left; font-size: 0.875rem; cursor: pointer; box-shadow: inset 0 0 0 1px #0f172a1f, inset 0 0 0 2px #ffffff26; transition: translate 0.3s cubic-bezier(0.2, 1.4, 0.4, 1); } .color:hover { translate: 0 -4px; } .color:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 3px; }
.color b { font-size: 1.5rem; color: inherit; } .code { display: flex; align-items: center; gap: 0.5rem; margin-top: auto; font-family: var(--font-mono); font-size: 1rem; font-weight: 600; }
.letters { font-size: clamp(1.8rem, 3vw, 2.4rem); font-weight: 700; line-height: 1.08; letter-spacing: -0.02em; color: var(--ui-text-highlighted); }
</style>
