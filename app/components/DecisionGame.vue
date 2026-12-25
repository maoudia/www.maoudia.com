<script setup lang="ts">
// The second game: situations instead of technologies. Each answer moves three meters, and the character reacts.
const { lang, t, to } = useSite()
const { data: roles } = await useRoles()
const d = computed(() => t.value.call)
const list = computed(() => scenes[lang.value])
const at = ref(0), picked = shallowRef<Choice>(), count = ref(0), good = ref(0)
const START = { value: 40, trust: 40, pace: 40 }
const score = ref({ ...START })
const meters = ['value', 'trust', 'pace'] as const
const scene = computed(() => list.value[at.value])
const role = computed(() => roles.value?.find((one) => one.stem.endsWith(scene.value?.role ?? '')))
const reaction = computed(() => ({ good: picked.value ? helps(picked.value) : true, n: count.value }))
const box = useTemplateRef('box')

function pick(choice: Choice) {
  picked.value = choice; count.value++
  if (helps(choice)) good.value++
  for (const key of meters) score.value[key] = Math.max(0, Math.min(100, score.value[key] + choice[key] * 0.9))
}
async function next() { picked.value = undefined; at.value++; await nextTick(); box.value?.focus({ preventScroll: true }) }
function restart() { at.value = 0; picked.value = undefined; score.value = { ...START }; good.value = 0 }
</script>

<template>
  <section class="pane r-pane grid overflow-hidden lg:grid-cols-[20rem_minmax(0,1fr)]" :aria-label="d.title">
    <div class="flex flex-col border-b border-default max-lg:flex-row lg:border-r lg:border-b-0">
      <LazyAvatarScene hydrate-on-visible class="min-h-40 flex-1 lg:min-h-64" :reaction="reaction" />
      <dl class="flex-1 space-y-3.5 self-center p-5 lg:w-full lg:flex-none lg:p-7">
        <div v-for="key in meters" :key="key">
          <dt class="flex justify-between text-sm font-medium text-highlighted">{{ d.meters[key] }}</dt>
          <dd class="well mt-1.5 h-2.5 rounded-full" role="meter" :aria-label="d.meters[key]" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(score[key])"><i class="block h-full rounded-full bg-(--person) transition-[width] duration-700" :style="{ width: `${score[key]}%` }" /></dd>
        </div>
      </dl>
    </div>
    <div ref="box" class="flex flex-col p-5 outline-none sm:p-8 lg:min-h-[33rem]" tabindex="-1">
      <template v-if="scene">
        <p class="text-sm text-muted">{{ at + 1 }} / {{ list.length }}<template v-if="role"> · {{ period(role, lang) }} · {{ role.title }}, {{ role.company }}</template></p>
        <h3 class="display mt-3 text-2xl sm:text-3xl">{{ scene.ask }}</h3>
        <ul class="mt-6 space-y-3">
          <li v-for="choice in scene.choices" :key="choice.text">
            <button type="button" class="choice" :class="picked && (picked === choice ? (helps(choice) ? 'good' : 'bad') : 'off')" :disabled="!!picked" @click="pick(choice)">
              <span>{{ choice.text }}</span>
              <UIcon v-if="picked === choice" :name="helps(choice) ? 'i-lucide-check' : 'i-lucide-x'" class="size-5 shrink-0" />
            </button>
          </li>
        </ul>
        <div class="mt-6 flex flex-1 flex-wrap items-end justify-between gap-4" aria-live="polite">
          <p v-if="picked" class="max-w-xl text-toned">{{ picked.reply }}</p><p v-else class="text-sm text-muted">{{ d.note }}</p>
          <UButton v-if="picked" :label="at < list.length - 1 ? d.next : d.end" color="neutral" size="lg" trailing-icon="i-lucide-arrow-right" @click="next" />
        </div>
      </template>
      <div v-else class="my-auto" aria-live="polite">
        <h3 class="display text-3xl sm:text-4xl">{{ d.done(good, list.length) }}</h3>
        <p class="mt-4 max-w-xl text-lg text-toned">{{ d.doneText }}</p>
        <div class="mt-7 flex flex-wrap gap-3"><UButton :to="to('experience/')" :label="d.read" color="neutral" size="lg" /><UButton :label="d.again" icon="i-lucide-rotate-ccw" color="neutral" variant="outline" size="lg" @click="restart" /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.choice { display: flex; width: 100%; align-items: center; justify-content: space-between; gap: 1rem; text-align: left; padding: 1rem 1.2rem; font-weight: 550; color: var(--ui-text-highlighted); background: var(--ui-bg); border-radius: calc(var(--round) * 1.2rem); box-shadow: inset 0 0 0 1px var(--ui-border-accented); cursor: pointer; transition: box-shadow 0.2s, transform 0.2s; }
.choice:enabled:hover { box-shadow: inset 0 0 0 2px var(--person); }
.choice:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 2px; }
.choice:disabled { cursor: default; }
.choice.good { box-shadow: inset 0 0 0 2px var(--ui-success); } .choice.good .iconify { color: var(--ui-success); }
.choice.bad { box-shadow: inset 0 0 0 2px var(--ui-error); } .choice.bad .iconify { color: var(--ui-error); }
.choice.off { background: none; color: var(--ui-text-muted); }
</style>
