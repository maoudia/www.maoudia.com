<script setup lang="ts">
// The visitor brings a need, answers the one question that is still open, watches the line work, and decides if it ships. They leave with the app.
import type { Factory } from '~/scenes/factory'

const { t, lang } = useSite()
const { look, night, still } = useLook()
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
const texts = computed(() => factoryText[lang.value])
const phase = ref<'need' | 'ask' | 'work' | 'review' | 'live'>('need')
const station = ref(0)
const picked = ref(0)
const option = ref(0)
const calm = ref(false)
const changed = ref(false)
const log = ref<{ who: 'person' | 'agent' | 'check'; text: string; bad?: boolean }[]>([])
const need = computed(() => texts.value.needs[picked.value]!)
const box = useTemplateRef('box')
const canvas = useTemplateRef('canvas')
const panel = useTemplateRef('panel')
let factory: Factory | undefined
let gone = false
let turn = 0
const observers: { disconnect: () => void }[] = []
const say = (who: 'person' | 'agent' | 'check', text: string, bad = false) => log.value.push({ who, text, bad })
/** Each step keeps the same pace with or without the 3D scene. */
const wait = async (seconds: number) => {
  if (factory) await factory.rest(seconds)
  else if (!still()) await new Promise((done) => setTimeout(done, seconds * 1000))
}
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
      texts.value.steps.map((one) => one.name),
      still,
    ) ?? undefined
  if (!factory) return
  const size = new ResizeObserver(() => factory?.size(box.value!.clientWidth, box.value!.clientHeight))
  size.observe(box.value!)
  const seen = new IntersectionObserver(([entry]) => factory?.run(entry!.isIntersecting))
  seen.observe(box.value!)
  observers.push(size, seen)
  factory.dress(night.value)
  factory.begin(texts.value.needs[0]!.id)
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

/** Plays the acts one after the other. As soon as the visitor does something else, the rest is dropped. */
async function perform(acts: (() => unknown)[]) {
  const mine = ++turn
  for (const act of acts) {
    await act()
    if (mine !== turn) return
  }
}
async function build(first: boolean) {
  await (factory?.build(first) ?? wait(1))
}
async function testAt(seconds?: number) {
  await ride(3, seconds)
  await factory?.test()
}
function pick(i: number) {
  picked.value = i
  log.value = []
  calm.value = changed.value = false
  phase.value = 'work'
  say('person', need.value.need)
  factory?.begin(need.value.id)
  return perform([
    () => ride(1),
    () => {
      say('agent', texts.value.said.reads)
      return wait(0.9)
    },
    () => turnTo('ask'),
  ])
}
function answer(i: number) {
  option.value = i
  say('person', need.value.options[i]!)
  factory?.write()
  phase.value = 'work'
  return perform([
    () => wait(1),
    async () => {
      await ride(2)
      say('agent', texts.value.said.builds)
      await build(true)
    },
    async () => {
      await testAt()
      say('check', need.value.fault, true)
      await wait(1.3)
    },
    async () => {
      await ride(2, 1)
      say('agent', texts.value.said.fixes)
      await factory?.repair()
    },
    async () => {
      await testAt(1)
      say('check', texts.value.said.green)
    },
    async () => {
      await ride(4)
      await factory?.protect()
      say('check', texts.value.said.safe)
    },
    async () => {
      await ride(5)
      await turnTo('review')
    },
  ])
}
function change() {
  changed.value = true
  phase.value = 'work'
  say('person', texts.value.said.asks)
  return perform([
    async () => {
      await ride(2, 1.6)
      say('agent', texts.value.said.changes)
      await build(false)
      calm.value = !calm.value
    },
    async () => {
      await testAt(1)
      say('check', texts.value.said.green)
      await ride(5, 1.6)
    },
    () => turnTo('review'),
  ])
}
function approve() {
  say('person', texts.value.said.approves)
  phase.value = 'work'
  return perform([
    async () => {
      await ride(6)
      await factory?.launch()
    },
    () => turnTo('live'),
  ])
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
  <section ref="root" class="pane r-pane factory overflow-hidden" :class="{ full }" :aria-label="texts.title">
    <FactorySteps :station="station" />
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
      <FactoryPanel
        class="now"
        :phase="phase"
        :station="station"
        :need="need"
        :changed="changed"
        @pick="pick"
        @answer="answer"
        @approve="approve"
        @change="change"
        @restart="restart"
      />
      <div class="flex justify-center lg:justify-end">
        <MiniApp
          v-if="phase === 'review' || phase === 'live'"
          :id="need.id"
          :key="`${need.id}${option}`"
          :option="option"
          :calm="calm"
        />
        <FactoryJournal v-else-if="log.length" :log="log" />
      </div>
    </div>
  </section>
</template>

<style scoped>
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
</style>
