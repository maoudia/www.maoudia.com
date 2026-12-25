<script setup lang="ts">
// The career as a brain. A person writes a need, or an agent does with explore_mind: the same neurons light up, with the same evidence.
const { t, lang, to } = useSite()
const { still } = useLook()
const { data: pages } = await useRoles()
const d = computed(() => t.value.mind)
const roles = (pages.value ?? []).map((role) => ({ ...role, end: role.end ?? undefined, lang: lang.value, url: `${to('experience/')}#${roleId(role.path)}` }))
const mind = buildMind(roles), { neurons, synapses } = mind
const need = useState('need', () => ''), words = ref(need.value)
const picked = ref(-1), tour = ref(-1), flat = ref(false)
const answer = computed(() => need.value ? recall(need.value, roles) : undefined)

const around = (i: number) => new Set([i, ...synapses.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : [])])
const lit = computed(() => {
  if (picked.value >= 0) return around(picked.value)
  if (answer.value) {
    const { found, strengths, roles: close } = answer.value, set = new Set<number>()
    neurons.forEach((one, i) => {
      if (one.kind === 'role' ? close.includes(`${roles[i]!.title}, ${roles[i]!.company}`) : one.kind === 'skill' ? found.some(({ skill }) => skill === one.name) : strengths.includes(one.name)) { set.add(i); if (one.kind !== 'role') one.roles.forEach((role) => set.add(role)) }
    })
    return set
  }
  return new Set(tour.value < 0 ? [] : [...around(tour.value)].filter((i) => i === tour.value || neurons[i]!.kind !== 'role'))
})
const small = computed(() => [...lit.value].filter((i) => neurons[i]!.kind !== 'role').length)
const one = computed(() => neurons[picked.value])
const months = (neuron: Neuron) => t.value.match.time(monthsOf(neuron.roles.map((i) => roles[i]!)))
const years = (i: number) => `${roles[i]!.start.slice(0, 4)}${roles[i]!.end ? roles[i]!.end!.slice(0, 4) === roles[i]!.start.slice(0, 4) ? '' : `–${roles[i]!.end!.slice(0, 4)}` : ' →'}`
const wired = computed(() => [...around(picked.value)].filter((i) => i !== picked.value).map((i) => ({ i, name: neurons[i]!.name })))
const logo = (neuron: Neuron) => neuron.kind === 'skill' ? logoOf(neuron.name) : undefined

function ask(value = words.value) { words.value = value; need.value = value.trim(); picked.value = -1; tour.value = -1 }
function pick(i: number) { picked.value = picked.value === i ? -1 : i; tour.value = -1 }
const canvas = useTemplateRef('canvas'), labels = useTemplateRef<HTMLElement[]>('labels'), stage = useTemplateRef('stage')
let scene: ReturnType<typeof import('~/utils/mind-scene')['createMind']>, timer: ReturnType<typeof setInterval> | undefined, gone = false
watch(need, (value) => { words.value = value; picked.value = -1; tour.value = -1 })
watch(lit, (value) => scene?.light(value))
onMounted(async () => {
  const { createMind } = await import('~/utils/mind-scene')
  if (gone) return
  scene = createMind(canvas.value!, mind, labels.value!, still)
  if (!scene) { flat.value = true; return }
  scene.light(lit.value)
  // Until someone touches it, the brain goes through the career, one role after the other.
  if (!need.value) tour.value = 0
  timer = setInterval(() => { if (tour.value >= 0 && !still() && !document.hidden) tour.value = (tour.value + 1) % roles.length }, 5200)
})
onBeforeUnmount(() => { gone = true; clearInterval(timer); scene?.destroy() })
</script>

<template>
  <div class="not-prose">
    <div class="mind r-pane" :class="lit.size > 9 && 'many'">
      <form class="ask" @submit.prevent="ask()">
        <label for="need" class="display text-xl sm:text-2xl">{{ d.label }}</label>
        <div class="field mt-3"><input id="need" v-model="words" maxlength="600" autocomplete="off" :placeholder="d.ideas[0]"><button type="submit"><UIcon name="i-lucide-zap" class="size-4" />{{ d.go }}</button></div>
        <div class="mt-3 flex flex-wrap gap-2"><button v-for="idea in d.ideas" :key="idea" type="button" class="idea" @click="ask(idea)">{{ idea }}</button></div>
      </form>
      <div v-show="!flat" ref="stage" class="stage">
        <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
        <!-- The list under the brain has the same neurons for the keyboard and screen readers. -->
        <div class="absolute inset-0" aria-hidden="true">
          <button v-for="(neuron, i) in neurons" :key="neuron.kind + neuron.name + i" ref="labels" type="button" tabindex="-1" class="neuron" :class="[neuron.kind, neuron.lobe, lit.has(i) && 'lit', lit.size && !lit.has(i) && 'dim']" @click="pick(i)">
            <template v-if="neuron.kind === 'role'"><b>{{ neuron.name }}</b><small>{{ roles[i]!.company.split(',')[0] }} · {{ years(i) }}</small></template>
            <template v-else><img v-if="logo(neuron)" :src="logo(neuron)" alt="" width="40" height="40" draggable="false"><i v-else /><span>{{ neuron.name }}</span></template>
          </button>
        </div>
      </div>
      <div class="answer" aria-live="polite">
        <template v-if="one">
          <p class="flex items-start justify-between gap-3"><span class="display text-2xl">{{ one.name }}</span><button type="button" class="close" :aria-label="d.again" @click="picked = -1"><UIcon name="i-lucide-x" class="size-4" /></button></p>
          <p class="soft">{{ one.kind === 'role' ? `${roles[picked]!.company} · ${years(picked)}` : `${d.lobes[one.lobe]} · ${months(one)}` }}</p>
          <p v-if="one.kind === 'role'" class="mt-3">{{ roles[picked]!.summary }}</p>
          <p class="soft mt-4">{{ one.kind === 'role' ? d.wired : d.seen }}</p>
          <p class="mt-2 flex flex-wrap gap-1.5"><button v-for="link in wired" :key="link.i" type="button" class="idea" @click="pick(link.i)">{{ neurons[link.i]!.kind === 'role' ? `${link.name}, ${roles[link.i]!.company.split(',')[0]}` : link.name }}</button></p>
        </template>
        <template v-else-if="answer">
          <p class="flex items-start justify-between gap-3"><span class="display text-2xl"><template v-if="small">{{ small }} {{ d.neurons }}</template><template v-else>{{ d.none }}</template></span><button type="button" class="close" :aria-label="d.again" @click="ask('')"><UIcon name="i-lucide-x" class="size-4" /></button></p>
          <ul v-if="answer.found.length" class="mt-3 space-y-1.5"><li v-for="item in answer.found" :key="item.skill" class="flex items-center justify-between gap-4"><span class="flex items-center gap-2.5"><img v-if="logoOf(item.skill)" :src="logoOf(item.skill)" alt="" width="26" height="26">{{ item.skill }}</span><span class="soft tabular-nums">{{ t.match.time(item.months) }}</span></li></ul>
          <p v-if="answer.strengths.length" class="mt-3 flex flex-wrap gap-1.5"><span v-for="item in answer.strengths" :key="item" class="strong">{{ item }}</span></p>
          <p v-if="answer.missing.length" class="soft mt-3">{{ d.missing }}{{ lang === 'fr' ? ' :' : ':' }} {{ answer.missing.join(', ') }}</p>
          <a :href="helloUrl({ need, lang })" class="contact"><UIcon name="i-lucide-pen-line" class="size-4" />{{ d.contact }}</a>
        </template>
        <template v-else-if="tour >= 0">
          <p class="soft">{{ roles[tour]!.company }} · {{ years(tour) }}</p><p class="display mt-0.5 text-2xl">{{ roles[tour]!.title }}</p><p class="mt-2">{{ roles[tour]!.summary }}</p>
        </template>
        <p v-else>{{ d.hint }}</p>
      </div>
      <div class="line" role="group" :aria-label="d.roles">
        <button v-for="(role, i) in roles" :key="role.path" type="button" :aria-pressed="picked === i || (picked < 0 && tour === i)" @click="pick(i)"><b>{{ years(i) }}</b><span>{{ role.company.split(',')[0] }}</span></button>
      </div>
    </div>

    <section class="mt-16">
      <h2 class="display text-3xl">{{ d.all }}</h2>
      <p class="mt-2 max-w-2xl text-toned">{{ d.source }}</p>
      <div class="mt-8 columns-1 gap-10 sm:columns-2 lg:columns-3">
        <div v-for="lobe in LOBES" :key="lobe" class="mb-9 break-inside-avoid">
          <h3 class="font-semibold text-highlighted">{{ d.lobes[lobe] }}</h3>
          <ul class="mt-3 space-y-1.5">
            <template v-for="(neuron, i) in neurons" :key="i"><li v-if="neuron.lobe === lobe && neuron.kind !== 'role'" class="flex items-center gap-2.5">
              <img v-if="logo(neuron)" :src="logo(neuron)" alt="" width="24" height="24" loading="lazy" class="size-6"><i v-else class="grid size-6 place-items-center"><i class="size-2 rounded-full" :class="lobe === 'agents' ? 'bg-(--agent)' : 'bg-(--person)'" /></i>
              <span class="flex-1 text-highlighted">{{ neuron.name }}</span><span class="text-sm tabular-nums text-toned">{{ months(neuron) }}</span>
            </li></template>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Always night in here: the signals are light. */
.mind { position: relative; overflow: hidden; color: #e8eefc; background: radial-gradient(60% 70% at 28% 45%, #3a1a10 0%, transparent 70%), radial-gradient(65% 75% at 72% 50%, #0f2a66 0%, transparent 72%), #060a18; box-shadow: inset 0 0 0 1px #ffffff1c, 0 2rem 4rem -2rem #060a1899; }
.mind :deep(.display) { color: #fff; }
.stage { position: relative; isolation: isolate; height: 25rem; touch-action: pan-y; cursor: grab; user-select: none; }
.stage:active { cursor: grabbing; }
.ask { position: relative; z-index: 2; padding: 1.4rem 1.25rem 0; }
.field { display: flex; gap: 0.4rem; padding: 0.35rem; border-radius: calc(var(--round) * 1.4rem); background: #ffffff14; box-shadow: inset 0 0 0 1px #ffffff30; backdrop-filter: blur(16px); }
.field:focus-within { box-shadow: inset 0 0 0 2px #7cb8ff; }
input { flex: 1; min-width: 0; padding: 0.55rem 0.8rem; background: none; color: #fff; outline: none; }
input::placeholder { color: #b4c0da; }
.field button, .contact { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 1rem; border-radius: calc(var(--round) * 1.1rem); font-weight: 620; color: #0b1020; background: #fff; }
.contact { margin-top: 1.1rem; }
.idea, .strong { padding: 0.32rem 0.75rem; border-radius: 99px; font-size: 0.8125rem; text-align: left; color: #dbe5fb; background: #ffffff14; box-shadow: inset 0 0 0 1px #ffffff24; }
.idea:hover { background: #ffffff2b; color: #fff; }
.strong { background: #f9731633; box-shadow: inset 0 0 0 1px #fb923c80; color: #ffe3cf; }
button { cursor: pointer; }
button:focus-visible, .contact:focus-visible { outline: 2px solid #7cb8ff; outline-offset: 2px; }
.answer { position: relative; z-index: 2; margin: 0 1.25rem; padding: 1.25rem; border-radius: calc(var(--round) * 1.6rem); background: #0b1226d9; box-shadow: inset 0 0 0 1px #ffffff26, inset 0 1px 0 #ffffff40; backdrop-filter: blur(18px) saturate(1.5); }
.soft { font-size: 0.875rem; color: #b4c0da; }
.close { padding: 0.35rem; border-radius: 99px; background: #ffffff1c; }
.line { position: relative; z-index: 2; display: flex; gap: 0.5rem; overflow-x: auto; padding: 1.25rem; }
.line button { flex: 1 0 8.5rem; padding: 0.7rem 0 0; border-top: 2px solid #ffffff38; text-align: left; line-height: 1.3; transition: border-color 0.4s; }
.line b { display: block; font-weight: 640; }
.line span { font-size: 0.8125rem; color: #b4c0da; }
.line button[aria-pressed="true"] { border-color: #ff8a3c; }

.neuron { position: absolute; left: 0; top: 0; display: grid; justify-items: center; opacity: var(--near, 0); will-change: transform; transition: opacity 0.4s; }
.neuron span { position: absolute; top: 100%; margin-top: 0.2rem; padding: 0.05rem 0.4rem; border-radius: 6px; font-size: 0.75rem; font-weight: 560; white-space: nowrap; color: #fff; background: #060a18b0; opacity: 0; transition: opacity 0.25s; pointer-events: none; }
.neuron img { width: 2.1rem; height: 2.1rem; transition: width 0.35s, height 0.35s, filter 0.35s; }
.neuron i { width: 0.8rem; height: 0.8rem; border-radius: 99px; background: radial-gradient(circle at 35% 30%, #fff, #fb923c 55%); box-shadow: 0 0 0.9rem #fb923c; }
.neuron.agents i { background: radial-gradient(circle at 35% 30%, #fff, #4f9dff 55%); box-shadow: 0 0 0.9rem #4f9dff; }
.neuron.skill:not(.agents) i { background: radial-gradient(circle at 35% 30%, #fff, #a9b9dc 60%); box-shadow: 0 0 0.7rem #a9b9dc; }
.neuron.dim { opacity: calc(var(--near) * 0.28); }
.neuron.lit { opacity: 1; z-index: 101 !important; }
.neuron.lit img { width: 2.7rem; height: 2.7rem; filter: drop-shadow(0 0 0.8rem #8ec2ff); }
.neuron.lit span, .neuron:hover span { opacity: 1; }
.role { padding: 0.45rem 0.85rem; border-radius: calc(var(--round) * 1.1rem); text-align: center; line-height: 1.2; background: #1a2340e6; box-shadow: inset 0 0 0 1px #ffffff40, inset 0 1px 0 #ffffff70, 0 0 1.6rem #ff7a2a50; }
.role b { font-size: 0.8125rem; max-width: 11rem; }
.role small { font-size: 0.6875rem; color: #c3cee6; white-space: nowrap; }
.role.lit { background: linear-gradient(160deg, #ffa75c, #f4600c); color: #1a0a00; box-shadow: inset 0 1px 0 #ffffffb0, 0 0 2.4rem #ff7a2ab0; }
.role.lit small { color: #331400; }
@media (max-width: 1023px) { .role b { font-size: 0.6875rem; max-width: 7rem; } .role small { display: none; } .neuron img { width: 1.6rem; height: 1.6rem; } .neuron.lit img { width: 1.9rem; height: 1.9rem; } .many .neuron span, .role:not(.lit) { opacity: 0 !important; } }
@media (min-width: 1024px) {
  .mind { height: max(42rem, min(56rem, 100svh - var(--ui-header-height) - 3rem)); }
  .mind { display: flex; flex-direction: column; }
  .stage { position: absolute; inset: 0 0 5rem 22rem; height: auto; }
  .ask { width: 24rem; padding: 2rem 0 0 2rem; }
  .answer { width: 22rem; margin: 1.5rem 0 7rem 2rem; min-height: 0; overflow-y: auto; }
  .line { position: absolute; inset: auto 0 0; padding: 0 2rem 1.5rem; }
}
</style>
