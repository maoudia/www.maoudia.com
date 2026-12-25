<script setup lang="ts">
// The visitor sends each need to the way of working that fits. The rule is the one of the guide (shared/utils/method.ts).
import type { Factory } from '~/utils/factory'

const { lang, t } = useSite()
const { look, night, still } = useLook()
const { data: roles } = await useRoles()
const d = computed(() => t.value.factory), m = computed(() => method[lang.value])
const jobs = computed(() => factoryJobs(lang.value))
const at = ref(0), sent = ref<Level>(), moving = ref(false), results = ref<('good' | 'slow' | 'fault')[]>([])
const job = computed(() => jobs.value[at.value])
const role = computed(() => roles.value?.find((one) => one.stem.endsWith(job.value?.role ?? '')))
const traits = computed(() => (['clear', 'checkable', 'often', 'costly'] as const).map((key) => ({ key, yes: job.value!.need[key], text: d.value.traits[key][job.value!.need[key] ? 0 : 1]! })))
const count = (kind: string) => results.value.filter((one) => one === kind).length
const last = computed(() => results.value.at(-1))
const box = useTemplateRef('box'), canvas = useTemplateRef('canvas'), card = useTemplateRef('card')
let factory: Factory | undefined, gone = false
const observers: { disconnect: () => void }[] = []

onMounted(async () => {
  const { createFactory } = await import('~/utils/factory')
  if (gone) return
  factory = createFactory(canvas.value!, still) ?? undefined
  if (!factory) return
  const size = new ResizeObserver(() => factory?.size(box.value!.clientWidth, box.value!.clientHeight)); size.observe(box.value!)
  const seen = new IntersectionObserver(([entry]) => factory?.run(entry!.isIntersecting)); seen.observe(box.value!)
  observers.push(size, seen); factory.dress(night.value); factory.bring()
})
let waiting = 0
watch(look, () => { waiting ||= requestAnimationFrame(() => { waiting = 0; factory?.dress(night.value) }) })
onBeforeUnmount(() => { gone = true; cancelAnimationFrame(waiting); observers.forEach((one) => one.disconnect()); factory?.destroy() })

async function send(level: Level) {
  if (moving.value || sent.value || !job.value) return
  const gap = LEVELS.indexOf(level) - LEVELS.indexOf(job.value.level), result = gap === 0 ? 'good' : gap > 0 ? 'fault' : 'slow'
  sent.value = level; moving.value = true
  await factory?.route(level, result)
  if (gone) return
  results.value.push(result); moving.value = false
}
async function next() { at.value++; sent.value = undefined; if (job.value) factory?.bring(); await nextTick(); card.value?.focus({ preventScroll: true }) }
function restart() { at.value = 0; sent.value = undefined; results.value = []; factory?.clear(); factory?.bring() }
</script>

<template>
  <section class="pane r-pane overflow-hidden" :aria-label="d.title">
    <div ref="box" class="relative h-80 sm:h-112"><canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" /></div>
    <div ref="card" class="border-t border-default p-5 outline-none sm:p-8 lg:min-h-80" tabindex="-1">
      <div v-if="job" class="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p class="text-sm text-muted">{{ at + 1 }} / {{ jobs.length }}<template v-if="role"> · {{ role.title }}, {{ role.company }}</template></p>
          <h3 class="display mt-2 text-2xl sm:text-3xl">{{ job.name }}</h3>
          <ul class="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2"><li v-for="trait in traits" :key="trait.key" class="flex items-center gap-2 text-toned"><UIcon :name="trait.yes === (trait.key !== 'costly') ? 'i-lucide-circle-check' : 'i-lucide-circle-alert'" class="size-4 shrink-0" :class="trait.yes === (trait.key !== 'costly') ? 'text-success' : 'text-secondary'" />{{ trait.text }}</li></ul>
        </div>
        <div aria-live="polite">
          <template v-if="!sent">
            <p class="font-medium text-highlighted">{{ d.ask }}</p>
            <div class="mt-3 grid gap-3 sm:grid-cols-3">
              <button v-for="level in LEVELS" :key="level" type="button" class="route" @click="send(level)"><LevelMark :level="level" class="h-7" /><span class="flex gap-1 text-toned" aria-hidden="true"><UIcon v-if="level !== 'fusion'" name="i-lucide-user-round" /><UIcon v-if="level !== 'hand'" name="i-lucide-bot" /></span><strong>{{ m.levels[level].name }}</strong><small>{{ m.levels[level].short }}</small></button>
            </div>
          </template>
          <p v-else-if="moving" class="text-toned">{{ d.working }}</p>
          <template v-else>
            <p class="display text-2xl" :class="last === 'good' ? 'text-success!' : last === 'fault' ? 'text-error!' : ''">{{ d.results[last!] }}</p>
            <p class="mt-2 text-toned"><template v-if="last !== 'good'">{{ d.better }} {{ m.levels[job.level].name }}. </template>{{ m.reasons[job.reason] }}</p>
            <UButton :label="at < jobs.length - 1 ? d.next : d.end" color="neutral" size="lg" trailing-icon="i-lucide-arrow-right" class="mt-5" @click="next" />
          </template>
        </div>
      </div>
      <div v-else aria-live="polite">
        <h3 class="display text-3xl sm:text-4xl">{{ d.done(count('good'), jobs.length) }}</h3>
        <p class="mt-3 max-w-2xl text-lg text-toned">{{ d.sum(count('fault'), count('slow')) }} {{ d.doneText }}</p>
        <UButton :label="t.games.again" icon="i-lucide-rotate-ccw" color="neutral" variant="outline" size="lg" class="mt-6" @click="restart" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.route { display: flex; flex-direction: column; align-items: center; gap: 0.15rem; padding: 1rem 0.6rem; text-align: center; color: var(--ui-text-highlighted); background: var(--ui-bg); border-radius: calc(var(--round) * 1.2rem); box-shadow: inset 0 0 0 1px var(--ui-border-accented); cursor: pointer; transition: box-shadow 0.2s; }
.route svg { margin-bottom: 0.5rem; } .route small { font-size: 0.8125rem; color: var(--ui-text-toned); }
.route:hover { box-shadow: inset 0 0 0 2px var(--person); }
.route:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 2px; }
</style>
