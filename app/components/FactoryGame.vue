<script setup lang="ts">
// The visitor brings a need, answers the one question that is still open, watches the line work, and decides if it ships. They leave with the app.
import type { Factory } from '~/scenes/factory'

const { lang, to } = useSite()
const { look, night, still } = useLook()
const { t } = useSite()
const root = useTemplateRef('root')
const zoom = ref(1)
/** The numbers press the buttons of the step, in their order. */
const choose = (i: number) => root.value?.querySelectorAll<HTMLElement>('.now button')[i]?.click()
const { full, enlarge } = useFullScreen(root, {
  '+': () => zoomBy(1.5),
  '=': () => zoomBy(1.5),
  '-': () => zoomBy(1 / 1.5),
  ...Object.fromEntries(
    [0, 1, 2].flatMap((i) => [`Digit${i + 1}`, `Numpad${i + 1}`].map((key) => [key, () => choose(i)])),
  ),
})
function zoomBy(by: number) {
  zoom.value = Math.min(2.5, Math.max(1, zoom.value * by))
  if (zoom.value < 1.02) zoom.value = 1
  factory?.zoom(zoom.value)
}
const d = computed(() => factoryText[lang.value])
const phase = ref<'need' | 'ask' | 'work' | 'review' | 'live'>('need')
const station = ref(0)
const picked = ref(0)
const option = ref(0)
const calm = ref(false)
const changed = ref(false)
const log = ref<{ who: 'person' | 'agent' | 'check'; text: string; bad?: boolean }[]>([])
const need = computed(() => d.value.needs[picked.value]!)
const box = useTemplateRef('box')
const canvas = useTemplateRef('canvas')
const panel = useTemplateRef('panel')
const ICONS = { person: 'i-lucide-user-round', check: 'i-lucide-shield-check' }
let factory: Factory | undefined
let gone = false
let turn = 0
const observers: { disconnect: () => void }[] = []
const say = (who: 'person' | 'agent' | 'check', text: string, bad = false) => log.value.push({ who, text, bad })
/** Each step keeps the same pace with or without the 3D scene. */
const wait = (seconds: number) =>
  factory
    ? factory.rest(seconds)
    : still()
      ? Promise.resolve()
      : new Promise<void>((done) => setTimeout(done, seconds * 1000))
const ride = async (to: number, seconds?: number) => {
  station.value = to
  await factory?.go(to as Parameters<Factory['go']>[0], seconds)
}
const turnTo = async (next: typeof phase.value) => {
  phase.value = next
  await nextTick()
  panel.value?.focus({ preventScroll: true })
}

onMounted(async () => {
  const { createFactory } = await import('~/scenes/factory')
  await document.fonts.ready
  if (gone) return
  factory =
    createFactory(
      canvas.value!,
      d.value.steps.map((one) => one.name),
      still,
    ) ?? undefined
  if (!factory) return
  const size = new ResizeObserver(() => factory?.size(box.value!.clientWidth, box.value!.clientHeight))
  size.observe(box.value!)
  const seen = new IntersectionObserver(([entry]) => factory?.run(entry!.isIntersecting))
  seen.observe(box.value!)
  observers.push(size, seen)
  factory.dress(night.value)
  factory.begin(d.value.needs[0]!.id)
})
let waiting = 0
watch(look, () => {
  waiting ||= requestAnimationFrame(() => {
    waiting = 0
    factory?.dress(night.value)
  })
})
onBeforeUnmount(() => {
  gone = true
  turn++
  cancelAnimationFrame(waiting)
  observers.forEach((one) => one.disconnect())
  factory?.destroy()
})

async function pick(i: number) {
  const mine = ++turn
  picked.value = i
  log.value = []
  calm.value = changed.value = false
  station.value = 1
  phase.value = 'work'
  say('person', need.value.need)
  factory?.begin(need.value.id)
  await ride(1)
  if (mine !== turn) return
  say('agent', d.value.said.reads)
  await wait(0.9)
  if (mine === turn) await turnTo('ask')
}
async function answer(i: number) {
  const mine = ++turn
  const over = () => mine !== turn
  option.value = i
  say('person', need.value.options[i]!)
  factory?.write()
  phase.value = 'work'
  await wait(1)
  if (over()) return
  await ride(2)
  say('agent', d.value.said.builds)
  await (factory?.build(true) ?? wait(1))
  if (over()) return
  await ride(3)
  await factory?.test()
  say('check', need.value.fault, true)
  await wait(1.3)
  if (over()) return
  await ride(2, 1)
  say('agent', d.value.said.fixes)
  await factory?.repair()
  if (over()) return
  await ride(3, 1)
  await factory?.test()
  say('check', d.value.said.green)
  if (over()) return
  await ride(4)
  await factory?.protect()
  say('check', d.value.said.safe)
  if (over()) return
  await ride(5)
  await turnTo('review')
}
async function change() {
  const mine = ++turn
  changed.value = true
  phase.value = 'work'
  say('person', d.value.said.asks)
  await ride(2, 1.6)
  say('agent', d.value.said.changes)
  await (factory?.build(false) ?? wait(1))
  calm.value = !calm.value
  if (mine !== turn) return
  await ride(3, 1)
  await factory?.test()
  say('check', d.value.said.green)
  await ride(5, 1.6)
  if (mine === turn) await turnTo('review')
}
async function approve() {
  const mine = ++turn
  say('person', d.value.said.approves)
  phase.value = 'work'
  await ride(6)
  await factory?.launch()
  if (mine === turn) await turnTo('live')
}
function restart() {
  turn++
  phase.value = 'need'
  station.value = 0
  log.value = []
  factory?.begin(need.value.id)
}
</script>

<template>
  <section ref="root" class="pane r-pane factory overflow-hidden" :class="{ full }" :aria-label="d.title">
    <ol class="steps">
      <li
        v-for="(one, i) in d.steps"
        :key="one.name"
        :aria-current="station === i ? 'step' : undefined"
        :class="[station === i && 'on', station > i && 'past', (i === 0 || i === 5) && 'person']"
      >
        <UIcon :name="one.icon" /><span>{{ one.name }}</span>
      </li>
    </ol>
    <div ref="box" class="box relative h-72 sm:h-104">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" /><ViewTools
        class="absolute! right-3 bottom-3"
        :zoom="zoom"
        :max="2.5"
        :full="full"
        @zoom="zoomBy"
        @fit="zoomBy(1 / 9)"
        @full="enlarge"
      /><PlayKeys
        v-if="full"
        class="left-4! translate-none!"
        :keys="[
          ['1 2 3', t.closer.keys.pick],
          ['+ −', t.closer.keys.zoom],
        ]"
        :touch="t.closer.keys.tap"
      />
    </div>
    <div
      ref="panel"
      class="grid gap-8 border-t border-default p-5 outline-none sm:p-8 lg:min-h-88 lg:grid-cols-[1.25fr_1fr] lg:gap-14"
      tabindex="-1"
    >
      <div class="now">
        <template v-if="phase === 'need'">
          <h3 class="display text-2xl sm:text-3xl">{{ d.ask }}</h3>
          <p class="mt-2 text-toned">{{ d.text }}</p>
          <div class="mt-6 grid gap-3 sm:grid-cols-3">
            <button v-for="(one, i) in d.needs" :key="one.id" type="button" class="need" @click="pick(i)">
              <UIcon :name="one.icon" class="size-7 text-(--person)" /><b>{{ one.name }}</b
              ><span>{{ one.need }}</span>
            </button>
          </div>
        </template>
        <template v-else-if="phase === 'ask'">
          <p class="flex items-center gap-2 text-sm text-toned"><AgentFace :mood="6" />{{ d.vague }}</p>
          <h3 class="display mt-2 text-2xl sm:text-3xl">{{ need.question }}</h3>
          <div class="mt-6 grid gap-3 sm:grid-cols-2">
            <button v-for="(one, i) in need.options" :key="one" type="button" class="need" @click="answer(i)">
              <b>{{ one }}</b>
            </button>
          </div>
        </template>
        <template v-else-if="phase === 'work'"
          ><p class="text-sm text-toned">{{ d.steps[station]!.who }}</p>
          <h3 class="display mt-1 text-2xl sm:text-3xl">{{ d.steps[station]!.name }}</h3>
          <p class="mt-2 text-lg text-toned">{{ d.steps[station]!.text }}</p></template
        >
        <template v-else-if="phase === 'review'">
          <p class="flex items-center gap-2 text-sm text-toned">
            <UIcon name="i-lucide-user-round" class="size-4 text-(--person)" />{{ d.yours }}
          </p>
          <h3 class="display mt-2 text-2xl sm:text-3xl">{{ d.review }}</h3>
          <p class="mt-2 text-toned">{{ d.reviewText }}</p>
          <div class="mt-6 flex flex-wrap gap-3">
            <UButton
              :label="d.approve"
              icon="i-lucide-rocket"
              color="secondary"
              size="xl"
              class="text-(--ui-color-neutral-950)"
              @click="approve"
            /><UButton
              v-if="!changed"
              :label="d.change"
              icon="i-lucide-undo-2"
              color="neutral"
              variant="outline"
              size="xl"
              @click="change"
            />
          </div>
        </template>
        <template v-else>
          <h3 class="display text-2xl sm:text-3xl">{{ d.live }}</h3>
          <p class="mt-2 text-lg text-toned">{{ d.liveText }}</p>
          <div class="mt-6 flex flex-wrap gap-3">
            <UButton :label="d.another" icon="i-lucide-rotate-ccw" color="neutral" size="lg" @click="restart" /><UButton
              :to="to('software-factory/')"
              :label="d.more"
              color="neutral"
              variant="ghost"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
            />
          </div>
        </template>
      </div>
      <div class="flex justify-center lg:justify-end">
        <MiniApp
          v-if="phase === 'review' || phase === 'live'"
          :id="need.id"
          :key="`${need.id}${option}`"
          :option="option"
          :calm="calm"
        />
        <ol v-else-if="log.length" class="w-full space-y-2.5" :aria-label="d.journal" aria-live="polite">
          <li
            v-for="(one, i) in log.slice(-5)"
            :key="`${log.length - Math.min(5, log.length) + i}`"
            class="said"
            :class="[one.who, one.bad && 'bad']"
          >
            <AgentFace v-if="one.who === 'agent' && !one.bad" /><UIcon
              v-else
              :name="one.bad ? 'i-lucide-circle-x' : ICONS[one.who as keyof typeof ICONS]"
              class="mt-0.5 size-5 shrink-0"
            />{{ one.text }}
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.steps {
  display: flex;
  gap: 0.25rem;
  padding: 0.75rem;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--ui-border);
}
.steps li {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0 0.8rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--ui-text-toned);
  transition:
    background 0.4s,
    color 0.4s;
}
.steps .past {
  color: var(--ui-text-highlighted);
}
.steps .past .iconify {
  color: var(--ui-success);
}
.steps .on {
  color: var(--key-text);
  background: var(--key-fill, var(--key));
  box-shadow: var(--key-shadow);
}
.steps .on.person {
  color: #1a0d02;
  background: var(--person);
}
.full {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  border: 0;
  border-radius: 0;
  overflow-y: auto;
  color: var(--ui-text);
  background: var(--ui-bg) !important;
}
.full .box {
  flex: 1 0 18rem;
  height: auto;
}
.full .steps {
  flex: none;
}
.need {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1.1rem 1.2rem;
  text-align: left;
  line-height: 1.35;
  color: var(--ui-text-toned);
  background: var(--ui-bg);
  border-radius: var(--r-in);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
  cursor: pointer;
  transition:
    box-shadow 0.2s,
    translate 0.2s;
}
.need b {
  color: var(--ui-text-highlighted);
}
.need .iconify + b {
  margin-top: 0.4rem;
}
.need:hover {
  box-shadow: inset 0 0 0 2px var(--person);
  translate: 0 -2px;
}
.need:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
.said {
  display: flex;
  gap: 0.7rem;
  padding: 0.7rem 1rem;
  border-radius: var(--r-in);
  line-height: 1.4;
  color: var(--ui-text-highlighted);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border);
}
.person .iconify {
  color: var(--person);
}
.agent .iconify {
  color: var(--agent);
}
.check .iconify {
  color: var(--ui-success);
}
.bad .iconify {
  color: var(--ui-error);
}
.steps .person .iconify {
  color: inherit;
}
@media (max-width: 899px) {
  .steps li:not(.on) span {
    display: none;
  }
  .steps li {
    flex: 1 0 auto;
    padding: 0 0.6rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .said {
    animation: up 0.4s cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  @keyframes up {
    from {
      opacity: 0;
      transform: translateY(0.8rem);
    }
  }
}
</style>
