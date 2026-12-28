<script setup lang="ts">
// The career as a brain. A person writes a need, or an agent does with explore_mind: the same neurons light up, with the same evidence.
const { t, lang, to } = useSite()
const { look, still } = useLook()
const { data: pages } = await useRoles()
const texts = computed(() => pageText[lang.value].mind)
const roles = (pages.value ?? []).map((role) => ({
  ...role,
  end: role.end ?? undefined,
  lang: lang.value,
  url: `${to('experience/')}#${roleId(role.path)}`,
}))
const mind = buildMind(roles)
const { neurons } = mind
const need = useState('need', () => '')
const words = ref(need.value)
/** What is in view: one neuron, or one part of the brain. Until someone touches it, the brain shows itself, people first. */
const focus = ref<MindFocus>()
const auto = ref(false)
const flat = ref(false)
const zoom = ref(1)
const steps = ['value', 'people', 'agile', ...roles.map((_, i) => i).reverse(), 'agents'] as MindFocus[]
const answer = computed(() => (need.value ? recall(need.value, roles) : undefined))
const lit = computed(() => litNeurons(mind, roles, focus.value, answer.value))
const small = computed(() => [...lit.value].filter((i) => neurons[i]!.kind !== 'role').length)
/** The first use of a technology. A role or a strength has none. */
function since({ kind, name, roles: places }: Neuron) {
  if (kind !== 'skill') return ''
  const users = places.map((i) => roles[i]!)
  return t.value.match.since(sinceOf(name, users))
}
const panel = computed(() => {
  if (focus.value === undefined) return
  const { lobes, about } = texts.value
  return panelOf(mind, roles, focus.value, { lobes, about, since })
})

function close() {
  focus.value = undefined
  auto.value = false
}
function ask(value = words.value) {
  words.value = value
  need.value = value.trim()
  close()
}
function pick(at: MindFocus) {
  focus.value = focus.value === at && !auto.value ? undefined : at
  auto.value = false
}
const root = useTemplateRef('root')
const { full, enlarge } = useFullScreen(root, {
  '+': () => scene?.zoom(1.5),
  '=': () => scene?.zoom(1.5),
  '-': () => scene?.zoom(1 / 1.5),
  ArrowLeft: () => scene?.spin(-0.3, 0),
  ArrowRight: () => scene?.spin(0.3, 0),
  ArrowUp: () => scene?.spin(0, -0.15),
  ArrowDown: () => scene?.spin(0, 0.15),
})
const canvas = useTemplateRef('canvas')
const labels = useTemplateRef('labels')
let scene: ReturnType<(typeof import('~/scenes/mind-scene'))['createMind']>
let timer: ReturnType<typeof setInterval> | undefined
let gone = false
watch(need, (value) => {
  words.value = value
  close()
})
watch(look, () => requestAnimationFrame(() => scene?.dress()), { deep: true })
const hub = () => (typeof focus.value === 'number' ? focus.value : undefined)
watch(lit, (value) => scene?.light(value, !auto.value, hub()), { flush: 'post' })
onMounted(async () => {
  const { createMind } = await import('~/scenes/mind-scene')
  if (gone) return
  scene = createMind(canvas.value!, mind, labels.value!.labels!, still, (value) => {
    zoom.value = value
  })
  if (!scene) {
    flat.value = true
    return
  }
  if (!need.value && focus.value === undefined) {
    auto.value = true
    focus.value = steps[0]
  }
  scene.light(lit.value, !auto.value, hub())
  timer = setInterval(() => {
    if (auto.value && !still() && !document.hidden)
      focus.value = steps[(steps.indexOf(focus.value!) + 1) % steps.length]
  }, 6500)
})
onBeforeUnmount(() => {
  gone = true
  clearInterval(timer)
  scene?.destroy()
})
</script>

<template>
  <div class="not-prose">
    <div ref="root" class="mind r-pane" :class="[lit.size > 16 && 'many', full && 'full']">
      <form class="ask" @submit.prevent="ask()">
        <label for="need" class="display text-xl sm:text-2xl">{{ texts.label }}</label>
        <div class="field mt-3">
          <input id="need" v-model="words" maxlength="600" autocomplete="off" :placeholder="texts.ideas[0]" /><button
            type="submit"
            class="key"
          >
            <UIcon name="i-lucide-zap" class="size-4" />{{ texts.go }}
          </button>
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button v-for="idea in texts.ideas" :key="idea" type="button" class="idea" @click="ask(idea)">
            {{ idea }}
          </button>
        </div>
      </form>
      <div class="areas" role="group" :aria-label="texts.areas">
        <button
          v-for="lobe in LOBES"
          :key="lobe"
          type="button"
          class="idea"
          :class="focus === lobe && 'key'"
          :aria-pressed="focus === lobe"
          @click="pick(lobe)"
        >
          <UIcon :name="lobeIcons[lobe]" class="size-4" />{{ texts.lobes[lobe] }}
        </button>
      </div>
      <div v-show="!flat" class="stage">
        <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
        <!-- The list under the brain has the same neurons for the keyboard and screen readers. -->
        <MindLabels
          ref="labels"
          class="absolute inset-0"
          aria-hidden="true"
          :neurons="neurons"
          :roles="roles"
          :lit="lit"
          :named="zoom >= 1.9"
          @pick="pick"
        />
        <PlayKeys
          v-if="full"
          :keys="[
            ['← ↑ ↓ →', t.closer.keys.turn],
            ['+ −', t.closer.keys.zoom],
          ]"
          :touch="t.closer.keys.drag"
        />
      </div>
      <ViewTools
        v-show="!flat"
        class="tools"
        :zoom="zoom"
        :full="full"
        @zoom="scene?.zoom($event)"
        @fit="scene?.fit()"
        @full="enlarge"
      />
      <MindPanel
        :aria-live="auto ? 'off' : 'polite'"
        :panel="panel"
        :answer="answer"
        :need="need"
        :small="small"
        @pick="pick"
        @close="close"
        @clear="ask('')"
      />
      <div class="line" role="group" :aria-label="texts.roles">
        <button v-for="(role, i) in roles" :key="role.path" type="button" :aria-pressed="focus === i" @click="pick(i)">
          <b>{{ yearsOf(role) }}</b><span>{{ firmOf(role) }}</span>
        </button>
      </div>
    </div>

    <MindList class="mt-16" :neurons="neurons" :since="since" />
  </div>
</template>

<style scoped>
/* The room takes the ground of the look: paper by day, deep by night. */
.mind {
  --ink: var(--ui-text-highlighted);
  --soft: var(--ui-text-toned);
  --rule: color-mix(in oklab, var(--ink) 24%, transparent);
  --plate: color-mix(in oklab, var(--tint) 88%, transparent);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  color: var(--ui-text);
  background:
    radial-gradient(60% 70% at 28% 45%, color-mix(in oklab, var(--person) 20%, transparent), transparent 70%),
    radial-gradient(65% 75% at 72% 50%, color-mix(in oklab, var(--agent) 24%, transparent), transparent 72%),
    var(--ui-bg);
  box-shadow:
    inset 0 0 0 1px var(--rule),
    0 2rem 4rem -2rem color-mix(in oklab, var(--shade) 70%, transparent);
}
.stage {
  position: relative;
  isolation: isolate;
  height: 30rem;
  overflow: hidden;
  touch-action: pan-y;
  cursor: grab;
  user-select: none;
}
.stage:active {
  cursor: grabbing;
}
.ask {
  position: relative;
  z-index: 2;
  padding: 1.4rem 1.25rem 0;
}
.field {
  display: flex;
  gap: 0.4rem;
  padding: 0.35rem;
  border-radius: 99px;
  background: var(--plate);
  box-shadow: inset 0 0 0 1px var(--rule);
  backdrop-filter: blur(16px);
}
.field:focus-within {
  box-shadow: inset 0 0 0 2px var(--ui-primary);
}
input {
  flex: 1;
  min-width: 0;
  padding: 0.55rem 0.8rem;
  background: none;
  color: var(--ink);
  outline: none;
}
input::placeholder {
  color: var(--ui-text-muted);
}
.field button {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1rem;
  border-radius: 99px;
  font-weight: 620;
}
/* It takes the whole window. */
.mind.full {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  overflow-y: auto;
}
.full .stage {
  height: 62dvh;
  touch-action: none;
}
.areas {
  position: relative;
  z-index: 3;
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  padding: 1.1rem 1.25rem 0.9rem;
}
.areas .idea {
  flex: none;
}
.idea {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.tools {
  position: absolute;
  z-index: 102;
  right: 1.25rem;
  margin-top: -29.5rem;
}
.full .tools {
  margin-top: calc(-62dvh + 0.5rem);
}
.idea {
  padding: 0.32rem 0.75rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  text-align: left;
  color: var(--ink);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
}
.idea:not([aria-pressed='true']):hover {
  background: color-mix(in oklab, var(--agent) 22%, var(--ui-bg));
}
button {
  cursor: pointer;
}
button:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
.line {
  position: relative;
  z-index: 2;
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 1.25rem;
}
.line button {
  flex: 1 0 8.5rem;
  padding: 0.7rem 0 0;
  border-top: 2px solid var(--rule);
  text-align: left;
  line-height: 1.3;
  transition: border-color 0.4s;
}
.line b {
  display: block;
  font-weight: 640;
}
.line span {
  font-size: 0.8125rem;
  color: var(--soft);
}
.line button[aria-pressed='true'] {
  border-color: var(--person);
}
@media (max-width: 1023px) {
  .full .ask > div:last-child {
    display: none;
  }
}
@media (min-width: 1024px) {
  .mind {
    height: max(42rem, min(56rem, 100svh - var(--ui-header-height) - 3rem));
  }
  .mind {
    display: flex;
    flex-direction: column;
  }
  .stage,
  .full .stage {
    position: absolute;
    inset: 0 0 5.5rem 24rem;
    height: auto;
    mask-image: linear-gradient(to right, transparent, #000 3rem), linear-gradient(to top, transparent, #000 2rem);
    mask-composite: intersect;
  }
  .areas {
    position: absolute;
    z-index: 102;
    inset: 0 13rem auto 25.5rem;
    flex-wrap: wrap;
    padding: 1.5rem 0 0;
    overflow: visible;
  }
  .tools,
  .full .tools {
    top: 1.5rem;
    right: 1.5rem;
    margin: 0;
  }
  .ask {
    width: 24rem;
    padding: 2rem 0 0 2rem;
  }
  .line {
    position: absolute;
    inset: auto 0 0;
    padding: 0 2rem 1.5rem;
  }
}
</style>
