<script setup lang="ts">
// The career as a brain. A person writes a need, or an agent does with explore_mind: the same neurons light up, with the same evidence.
const { t, lang, to } = useSite()
const { look, still } = useLook()
const { data: pages } = await useRoles()
const d = computed(() => pageText[lang.value].mind)
const roles = (pages.value ?? []).map((role) => ({ ...role, end: role.end ?? undefined, lang: lang.value, url: `${to('experience/')}#${roleId(role.path)}` }))
const mind = buildMind(roles); const { neurons, synapses } = mind
const need = useState('need', () => ''); const words = ref(need.value)
/** What is in view: one neuron, or one part of the brain. Until someone touches it, the brain shows itself, people first. */
const focus = ref<number | Lobe>(); const auto = ref(false); const flat = ref(false); const zoom = ref(1)
const steps = ['value', 'people', 'agile', ...roles.map((_, i) => i).reverse(), 'agents'] as (number | Lobe)[]
const answer = computed(() => need.value ? recall(need.value, roles) : undefined)
const icons: Record<Lobe, string> = { value: 'i-lucide-target', people: 'i-lucide-users-round', agile: 'i-lucide-refresh-cw', agents: 'i-lucide-bot', code: 'i-lucide-code-xml', data: 'i-lucide-database', platform: 'i-lucide-cloud' }

const around = (i: number) => new Set([i, ...synapses.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : [])])
const withRoles = (list: number[]) => new Set([...list, ...list.flatMap((i) => neurons[i]!.roles)])
const indexes = (test: (one: Neuron, i: number) => boolean) => neurons.flatMap((neuron, i) => test(neuron, i) ? [i] : [])
const lit = computed(() => {
  const at = focus.value
  if (typeof at === 'number') return at < roles.length ? new Set([...around(at)].filter((i) => i === at || i >= roles.length)) : around(at)
  if (at) return withRoles(indexes((neuron) => neuron.kind !== 'role' && neuron.lobe === at))
  if (!answer.value) return new Set<number>()
  const { found, strengths, roles: close } = answer.value
  return new Set([...withRoles(indexes((neuron) => neuron.kind === 'skill' ? found.some(({ skill }) => skill === neuron.name) : neuron.kind === 'strength' && strengths.includes(neuron.name))), ...indexes((neuron, i) => neuron.kind === 'role' && close.includes(`${roles[i]!.title}, ${roles[i]!.company}`))])
})
const small = computed(() => [...lit.value].filter((i) => neurons[i]!.kind !== 'role').length)
const since = (neuron: Neuron) => neuron.kind === 'skill' ? t.value.match.since(sinceOf(neuron.name, neuron.roles.map((i) => roles[i]!))) : ''
const years = (i: number) => `${roles[i]!.start.slice(0, 4)}${roles[i]!.end ? roles[i]!.end!.slice(0, 4) === roles[i]!.start.slice(0, 4) ? '' : `–${roles[i]!.end!.slice(0, 4)}` : ' →'}`
const logo = (neuron: Neuron) => neuron.kind === 'skill' ? logoOf(neuron.name) : undefined
const proofs = (name: string) => roles.flatMap((role, i) => role.brings.filter((one) => one.name === name).map((one) => ({ i, proof: one.proof })))
const firm = (i: number) => roles[i]!.company.split(',')[0]!
/** The panel says the same thing as the brain, in words: the strengths with their proof first, then the tools. */
const panel = computed(() => {
  const at = focus.value
  if (at === undefined) return
  const inside = [...lit.value].filter((i) => i !== at).map((i) => ({ i, ...neurons[i]! })); const tools = inside.filter((one) => one.kind === 'skill'); const strengths = inside.filter((one) => one.kind === 'strength')
  if (typeof at !== 'number') return { title: d.value.lobes[at], under: '', text: d.value.about[at], proofs: strengths.map((one) => ({ i: one.i, name: one.name, proof: proofs(one.name).at(-1)!.proof })), tools }
  const one = neurons[at]!
  if (one.kind === 'role') return { title: one.name, under: `${roles[at]!.company} · ${years(at)}`, text: roles[at]!.summary, proofs: strengths.map((item) => ({ i: item.i, name: item.name, proof: proofs(item.name).find(({ i }) => i === at)!.proof })), tools }
  const seen = one.kind === 'strength' ? proofs(one.name) : one.roles.map((i) => ({ i, proof: roles[i]!.summary }))
  return { title: one.name, under: [d.value.lobes[one.lobe], since(one)].filter(Boolean).join(' · '), text: '', proofs: seen.map(({ i, proof }) => ({ i, name: `${roles[i]!.title}, ${firm(i)}`, proof })), tools: [] }
})

function ask(value = words.value) { words.value = value; need.value = value.trim(); focus.value = undefined; auto.value = false }
function pick(at: number | Lobe) { focus.value = focus.value === at && !auto.value ? undefined : at; auto.value = false }
const root = useTemplateRef('root'); const { full, enlarge } = useFullScreen(root, { '+': () => scene?.zoom(1.5), '=': () => scene?.zoom(1.5), '-': () => scene?.zoom(1 / 1.5), 'ArrowLeft': () => scene?.spin(-0.3, 0), 'ArrowRight': () => scene?.spin(0.3, 0), 'ArrowUp': () => scene?.spin(0, -0.15), 'ArrowDown': () => scene?.spin(0, 0.15) })
const canvas = useTemplateRef('canvas'); const labels = useTemplateRef<HTMLElement[]>('labels'); const stage = useTemplateRef('stage')
let scene: ReturnType<typeof import('~/scenes/mind-scene')['createMind']>; let timer: ReturnType<typeof setInterval> | undefined; let gone = false
watch(need, (value) => { words.value = value; focus.value = undefined; auto.value = false })
watch(look, () => requestAnimationFrame(() => scene?.dress()), { deep: true })
const hub = () => typeof focus.value === 'number' ? focus.value : undefined
watch(lit, (value) => scene?.light(value, !auto.value, hub()), { flush: 'post' })
onMounted(async () => {
  const { createMind } = await import('~/scenes/mind-scene')
  if (gone) return
  scene = createMind(canvas.value!, mind, labels.value!, still, (value) => { zoom.value = value })
  if (!scene) { flat.value = true; return }
  if (!need.value && focus.value === undefined) { auto.value = true; focus.value = steps[0] }
  scene.light(lit.value, !auto.value, hub())
  timer = setInterval(() => { if (auto.value && !still() && !document.hidden) focus.value = steps[(steps.indexOf(focus.value!) + 1) % steps.length] }, 6500)
})
onBeforeUnmount(() => { gone = true; clearInterval(timer); scene?.destroy() })
</script>

<template>
  <div class="not-prose">
    <div ref="root" class="mind r-pane" :class="[lit.size > 16 && 'many', full && 'full']">
      <form class="ask" @submit.prevent="ask()">
        <label for="need" class="display text-xl sm:text-2xl">{{ d.label }}</label>
        <div class="field mt-3"><input id="need" v-model="words" maxlength="600" autocomplete="off" :placeholder="d.ideas[0]"><button type="submit" class="key"><UIcon name="i-lucide-zap" class="size-4" />{{ d.go }}</button></div>
        <div class="mt-3 flex flex-wrap gap-2"><button v-for="idea in d.ideas" :key="idea" type="button" class="idea" @click="ask(idea)">{{ idea }}</button></div>
      </form>
      <div class="areas" role="group" :aria-label="d.areas">
        <button v-for="lobe in LOBES" :key="lobe" type="button" class="idea" :class="focus === lobe && 'key'" :aria-pressed="focus === lobe" @click="pick(lobe)"><UIcon :name="icons[lobe]" class="size-4" />{{ d.lobes[lobe] }}</button>
      </div>
      <div v-show="!flat" ref="stage" class="stage">
        <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
        <!-- The list under the brain has the same neurons for the keyboard and screen readers. -->
        <div class="absolute inset-0" aria-hidden="true">
          <button v-for="(neuron, i) in neurons" :key="neuron.kind + neuron.name + i" ref="labels" type="button" tabindex="-1" class="neuron" :class="[neuron.kind, neuron.lobe, lit.has(i) && 'lit', lit.size && !lit.has(i) && 'dim', zoom >= 1.9 && 'named']" @click="pick(i)">
            <template v-if="neuron.kind === 'role'"><b>{{ neuron.name }}</b><small>{{ firm(i) }} · {{ years(i) }}</small></template>
            <template v-else><img v-if="logo(neuron)" :src="logo(neuron)" alt="" width="56" height="56" draggable="false"><b v-else-if="neuron.kind === 'strength'" class="tile"><UIcon :name="icons[neuron.lobe]" /></b><i v-else /><span class="name">{{ neuron.name }}</span></template>
          </button>
        </div>
        <PlayKeys v-if="full" :keys="[['← ↑ ↓ →', t.closer.keys.turn], ['+ −', t.closer.keys.zoom]]" :touch="t.closer.keys.drag" />
      </div>
      <ViewTools v-show="!flat" class="tools" :zoom="zoom" :full="full" @zoom="scene?.zoom($event)" @fit="scene?.fit()" @full="enlarge" />
      <div class="answer" :aria-live="auto ? 'off' : 'polite'">
        <template v-if="panel">
          <p class="flex items-start justify-between gap-3"><span class="display text-2xl">{{ panel.title }}</span><button type="button" class="close" :aria-label="d.again" @click="focus = undefined; auto = false"><UIcon name="i-lucide-x" class="size-4" /></button></p>
          <p v-if="panel.under" class="soft mt-1">{{ panel.under }}</p>
          <p v-if="panel.text" class="mt-2">{{ panel.text }}</p>
          <ul v-if="panel.proofs.length" class="mt-4 space-y-3"><li v-for="item in panel.proofs" :key="item.i"><button type="button" class="proof" @click="pick(item.i)"><b>{{ item.name }}</b><span>{{ item.proof }}</span></button></li></ul>
          <template v-if="panel.tools.length">
            <p class="soft mt-4">{{ d.tools }}</p>
            <p class="mt-2 flex flex-wrap gap-1.5"><button v-for="tool in panel.tools" :key="tool.i" type="button" class="idea" @click="pick(tool.i)"><img v-if="logo(tool)" :src="logo(tool)" alt="" width="20" height="20">{{ tool.name }}</button></p>
          </template>
        </template>
        <template v-else-if="answer">
          <p class="flex items-start justify-between gap-3"><span class="display text-2xl"><template v-if="small">{{ small }} {{ d.neurons }}</template><template v-else>{{ d.none }}</template></span><button type="button" class="close" :aria-label="d.again" @click="ask('')"><UIcon name="i-lucide-x" class="size-4" /></button></p>
          <ul v-if="answer.found.length" class="mt-3 space-y-1.5"><li v-for="item in answer.found" :key="item.skill" class="flex items-center justify-between gap-4"><span class="flex items-center gap-2.5"><img v-if="logoOf(item.skill)" :src="logoOf(item.skill)" alt="" width="26" height="26">{{ item.skill }}</span><span class="soft tabular-nums">{{ t.match.since(item.since) }}</span></li></ul>
          <p v-if="answer.strengths.length" class="mt-3 flex flex-wrap gap-1.5"><span v-for="item in answer.strengths" :key="item" class="strong">{{ item }}</span></p>
          <p v-if="answer.missing.length" class="soft mt-3">{{ d.missing }}{{ lang === 'fr' ? ' :' : ':' }} {{ answer.missing.join(', ') }}</p>
          <a :href="helloPath({ need, lang })" class="contact key"><UIcon name="i-lucide-pen-line" class="size-4" />{{ d.contact }}</a>
        </template>
        <p v-else>{{ d.hint }}</p>
      </div>
      <div class="line" role="group" :aria-label="d.roles">
        <button v-for="(role, i) in roles" :key="role.path" type="button" :aria-pressed="focus === i" @click="pick(i)"><b>{{ years(i) }}</b><span>{{ firm(i) }}</span></button>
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
              <img v-if="logo(neuron)" :src="logo(neuron)" alt="" width="24" height="24" loading="lazy" class="size-6"><i v-else class="grid size-6 place-items-center"><UIcon v-if="neuron.kind === 'strength'" :name="icons[lobe]" class="size-5" :class="lobe === 'agents' ? 'text-(--agent)' : 'text-(--person)'" /><i v-else class="size-2 rounded-full bg-(--agent)" /></i>
              <span class="flex-1 text-highlighted">{{ neuron.name }}</span><span class="text-sm tabular-nums text-toned">{{ since(neuron) }}</span>
            </li></template>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* The room takes the ground of the look: paper by day, deep by night. */
.mind { --ink: var(--ui-text-highlighted); --soft: var(--ui-text-toned); --rule: color-mix(in oklab, var(--ink) 24%, transparent); --plate: color-mix(in oklab, var(--tint) 88%, transparent);
  position: relative; isolation: isolate; overflow: hidden; color: var(--ui-text); background: radial-gradient(60% 70% at 28% 45%, color-mix(in oklab, var(--person) 20%, transparent), transparent 70%), radial-gradient(65% 75% at 72% 50%, color-mix(in oklab, var(--agent) 24%, transparent), transparent 72%), var(--ui-bg); box-shadow: inset 0 0 0 1px var(--rule), 0 2rem 4rem -2rem color-mix(in oklab, var(--shade) 70%, transparent); }
.stage { position: relative; isolation: isolate; height: 30rem; overflow: hidden; touch-action: pan-y; cursor: grab; user-select: none; }
.stage:active { cursor: grabbing; }
.ask { position: relative; z-index: 2; padding: 1.4rem 1.25rem 0; }
.field { display: flex; gap: 0.4rem; padding: 0.35rem; border-radius: 99px; background: var(--plate); box-shadow: inset 0 0 0 1px var(--rule); backdrop-filter: blur(16px); }
.field:focus-within { box-shadow: inset 0 0 0 2px var(--ui-primary); }
input { flex: 1; min-width: 0; padding: 0.55rem 0.8rem; background: none; color: var(--ink); outline: none; }
input::placeholder { color: var(--ui-text-muted); }
.field button, .contact { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 1rem; border-radius: 99px; font-weight: 620; }
.contact { margin-top: 1.1rem; }
/* It takes the whole window. */
.mind.full { position: fixed; inset: 0; width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; overflow-y: auto; }
.full .stage { height: 62dvh; touch-action: none; }
.areas { position: relative; z-index: 3; display: flex; gap: 0.4rem; overflow-x: auto; padding: 1.1rem 1.25rem 0.9rem; }
.areas .idea { flex: none; }
.idea { display: inline-flex; align-items: center; gap: 0.4rem; }
.tools { position: absolute; z-index: 102; right: 1.25rem; margin-top: -29.5rem; }
.full .tools { margin-top: calc(-62dvh + 0.5rem); }
.proof { display: block; width: 100%; text-align: left; }
.proof b { display: block; color: color-mix(in oklab, var(--person) 55%, var(--ink)); font-weight: 640; }
.proof:hover b { text-decoration: underline; }
.proof span { font-size: 0.875rem; line-height: 1.45; }
.idea, .strong { padding: 0.32rem 0.75rem; border-radius: 99px; font-size: 0.8125rem; text-align: left; color: var(--ink); background: var(--chip); box-shadow: var(--chip-shadow); }
.idea:not([aria-pressed="true"]):hover { background: color-mix(in oklab, var(--agent) 22%, var(--ui-bg)); }
.strong { background: var(--person-soft); box-shadow: inset 0 0 0 1px var(--person); }
button { cursor: pointer; }
button:focus-visible, .contact:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 2px; }
.answer { position: relative; z-index: 2; margin: 0 1.25rem; padding: 1.25rem; border-radius: var(--r); background: var(--plate); box-shadow: inset 0 0 0 1px var(--rule), inset 0 1px 0 var(--lit); backdrop-filter: blur(18px) saturate(1.5); }
.soft { font-size: 0.875rem; color: var(--soft); }
.close { display: grid; place-items: center; flex: none; width: 2.25rem; height: 2.25rem; border-radius: 50%; background: color-mix(in oklab, var(--ink) 10%, transparent); transition: background 0.2s; cursor: pointer; } .close:hover { background: color-mix(in oklab, var(--ink) 20%, transparent); }
.line { position: relative; z-index: 2; display: flex; gap: 0.5rem; overflow-x: auto; padding: 1.25rem; }
.line button { flex: 1 0 8.5rem; padding: 0.7rem 0 0; border-top: 2px solid var(--rule); text-align: left; line-height: 1.3; transition: border-color 0.4s; }
.line b { display: block; font-weight: 640; }
.line span { font-size: 0.8125rem; color: var(--soft); }
.line button[aria-pressed="true"] { border-color: var(--person); }

.neuron { position: absolute; left: 0; top: 0; display: grid; justify-items: center; opacity: var(--near, 0); will-change: transform; transition: opacity 0.4s; }
.name { position: absolute; top: 100%; margin-top: 0.2rem; padding: 0.05rem 0.4rem; border-radius: 99px; font-size: 0.8125rem; font-weight: 600; white-space: nowrap; color: var(--ink); background: color-mix(in oklab, var(--ui-bg) 86%, transparent); opacity: 0; transition: opacity 0.25s; pointer-events: none; }
.neuron img, .tile { width: 2.3rem; height: 2.3rem; }
.tile { display: grid; place-items: center; border-radius: var(--tile-r); font-size: 1.3rem; color: #fff; background: linear-gradient(170deg, color-mix(in oklab, var(--person) 70%, white), color-mix(in oklab, var(--person) 85%, black) 85%); box-shadow: inset 0 1.5px 0 #ffffff90, inset 0 0 0 1px #ffffff38; }
.agents .tile { background: linear-gradient(170deg, color-mix(in oklab, var(--agent) 70%, white), color-mix(in oklab, var(--agent) 80%, black) 85%); }
.code .tile, .data .tile, .platform .tile { background: linear-gradient(170deg, #64789c, #26344f 85%); }
.neuron i { width: 0.8rem; height: 0.8rem; border-radius: 99px; background: radial-gradient(circle at 35% 30%, #fff, var(--person) 55%); box-shadow: 0 0 0.9rem var(--person); }
.neuron.agents i { background: radial-gradient(circle at 35% 30%, #fff, var(--agent) 55%); box-shadow: 0 0 0.9rem var(--agent); }
.neuron.skill:not(.agents) i { background: radial-gradient(circle at 35% 30%, #fff, #a9b9dc 60%); box-shadow: 0 0 0.7rem #a9b9dc; }
.neuron.dim { opacity: calc(var(--near) * 0.1); } .neuron.role.dim { opacity: 0; pointer-events: none; }
.neuron.lit { opacity: 1; z-index: 101 !important; }
.neuron.lit img, .lit .tile { width: 3.25rem; height: 3.25rem; }
.neuron.lit img { filter: drop-shadow(0 0 0.7rem color-mix(in oklab, var(--agent) 55%, transparent)); }
.lit .tile { font-size: 1.8rem; }
.neuron.lit .name, .neuron.named:not(.dim) .name, .neuron:hover .name { opacity: 1; }
.role { padding: 0.45rem 0.85rem; border-radius: 99px; text-align: center; line-height: 1.2; color: var(--ink); background: var(--plate); box-shadow: inset 0 0 0 1px var(--rule), inset 0 1px 0 var(--lit), 0 0 1.6rem color-mix(in oklab, var(--person) 32%, transparent); }
.role b { font-size: 0.875rem; max-width: 12rem; }
.role small { font-size: 0.75rem; color: var(--soft); white-space: nowrap; }
.role.lit { background: linear-gradient(160deg, color-mix(in oklab, var(--person) 65%, white), var(--person)); color: #1a0a00; box-shadow: inset 0 1px 0 #ffffffb0, 0 0 2.4rem color-mix(in oklab, var(--person) 65%, transparent); }
.role.lit small { color: #331400; }
@media (max-width: 1023px) { .full .ask > div:last-child { display: none; } .role b { font-size: 0.75rem; max-width: 7.5rem; } .role small { display: none; } .neuron.lit img, .lit .tile { width: 2.4rem; height: 2.4rem; } .lit .tile { font-size: 1.35rem; } .name { font-size: 0.6875rem; width: max-content; max-width: 6.6rem; white-space: normal; text-align: center; line-height: 1.2; } .many .neuron:not(.named) .name { display: none; } .neuron.role:not(.lit) { opacity: 0 !important; } }
@media (min-width: 1024px) {
  .mind { height: max(42rem, min(56rem, 100svh - var(--ui-header-height) - 3rem)); }
  .mind { display: flex; flex-direction: column; }
  .stage, .full .stage { position: absolute; inset: 0 0 5.5rem 24rem; height: auto; mask-image: linear-gradient(to right, transparent, #000 3rem), linear-gradient(to top, transparent, #000 2rem); mask-composite: intersect; }
  .areas { position: absolute; z-index: 102; inset: 0 13rem auto 25.5rem; flex-wrap: wrap; padding: 1.5rem 0 0; overflow: visible; }
  .tools, .full .tools { top: 1.5rem; right: 1.5rem; margin: 0; }
  .ask { width: 24rem; padding: 2rem 0 0 2rem; }
  .answer { width: 22rem; margin: 1.5rem 0 7rem 2rem; min-height: 0; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--rule) transparent; }
  .line { position: absolute; inset: auto 0 0; padding: 0 2rem 1.5rem; }
}
</style>
