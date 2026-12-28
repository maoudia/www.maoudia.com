<script setup lang="ts">
import type { Journey, JourneyState } from '~/scenes/journey'

const { t, lang } = useSite()
const { look, night, still } = useLook()
const { data: roles } = await useRoles()
const texts = computed(() => pageText[lang.value].journey)
/** The month for the role of today, one year or two years for the others. */
function years({ start, end }: RolePage) {
  const from = start.slice(0, 4)
  const until = end?.slice(0, 4)
  if (until) return from === until ? from : `${from} – ${until}`
  const locale = lang.value === 'fr' ? 'fr-FR' : 'en-GB'
  const month = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' })
  return `${month.format(new Date(`${start}-01`))} →`
}
const stops = computed(() => [
  { id: 'start', title: texts.value.start, years: texts.value.start, world: 'start' as const, gems: [] },
  ...(roles.value ?? []).map((role) => ({
    id: roleId(role.path),
    title: role.title,
    years: years(role),
    world: role.world,
    gems: role.brings.map((one) => one.name),
  })),
  { id: 'next', title: texts.value.next, years: texts.value.next, world: 'gate' as const, gems: [] },
])
const state = ref<JourneyState>({
  stop: 0,
  collected: [],
  helpers: false,
  atGate: false,
  dusk: false,
  done: false,
  progress: 0,
})
/** The road is there as soon as it is drawn, behind the invitation. It moves only when a person starts it. */
const status = ref<'loading' | 'ready' | 'on' | 'none'>('loading')
const asked = ref<'play' | 'watch'>()
const auto = ref(false)
const total = ref(0)
const box = useTemplateRef('box')
const { full, enlarge } = useFullScreen(box)
const keyNames = computed(() => t.value.closer.keys)
async function widen(on: boolean) {
  enlarge(on)
  await nextTick()
  canvas.value?.focus({ preventScroll: true })
}
const canvas = useTemplateRef('canvas')
const role = computed(() => (state.value.stop > 0 ? roles.value?.[state.value.stop - 1] : undefined))
let game: Journey | undefined
let gone = false
let pause: ReturnType<typeof setTimeout> | undefined
const observers: { disconnect: () => void }[] = []

onMounted(async () => {
  const { createJourney } = await import('~/scenes/journey')
  await document.fonts.ready
  if (gone) return
  game =
    createJourney(
      canvas.value!,
      stops.value,
      texts.value.sky,
      (value) => {
        state.value = value
      },
      still,
    ) ?? undefined
  if (!game) {
    status.value = 'none'
    return
  }
  total.value = game.total
  const size = new ResizeObserver(() => game?.size(box.value!.clientWidth, box.value!.clientHeight))
  size.observe(box.value!)
  const seen = new IntersectionObserver(([entry]) => {
    game?.run(entry!.isIntersecting)
  })
  seen.observe(box.value!)
  observers.push(size, seen)
  game.size(box.value!.clientWidth, box.value!.clientHeight)
  game.dress(night.value)
  game.run(true)
  status.value = 'ready'
  if (asked.value) start(asked.value)
})
async function start(how: 'play' | 'watch') {
  asked.value = how
  if (status.value !== 'ready') return
  game!.go(how === 'watch' ? 1 : 0)
  status.value = 'on'
  auto.value = how === 'watch'
  await nextTick()
  canvas.value?.focus({ preventScroll: true })
}
const go = (stop: number) => {
  auto.value = false
  game?.go(stop)
}
// "Just watch": it stays a moment at each stop, then goes on.
watch(
  () => [auto.value, state.value.stop] as const,
  ([on, stop]) => {
    clearTimeout(pause)
    if (on && stop >= 0 && stop < stops.value.length - 1)
      pause = setTimeout(
        () => {
          if (auto.value) game?.go(stop + 1)
        },
        stop ? 5200 : 300,
      )
  },
)
let waiting = 0
watch(look, () => {
  waiting ||= requestAnimationFrame(() => {
    waiting = 0
    game?.dress(night.value)
  })
})

const held = new Set<string>()
function steer() {
  if (!game) return
  Object.assign(game.controls, steeringOf(held))
  if (held.size) auto.value = false
}
/** Space jumps, Enter opens the gate. On a button, both belong to the button. */
function act(event: KeyboardEvent, down: boolean) {
  if (event.target !== canvas.value) return
  if (event.code === 'Space') {
    event.preventDefault()
    if (down) game!.controls.jump = true
  } else if (down && state.value.atGate) open()
}
function key(event: KeyboardEvent, down: boolean) {
  if (!game || status.value !== 'on' || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'Space' || event.code === 'Enter') {
    act(event, down)
    return
  }
  if (!isRoadKey(event.code)) return
  event.preventDefault()
  if (down) held.add(event.code)
  else held.delete(event.code)
  steer()
}
function open() {
  game?.open()
  canvas.value?.focus({ preventScroll: true })
}
const stick = ref<{ x: number; y: number; dx: number; dy: number }>()
function grab(event: PointerEvent) {
  if (!game || status.value !== 'on') return
  const { x, y } = box.value!.getBoundingClientRect()
  canvas.value!.setPointerCapture(event.pointerId)
  stick.value = { x: event.clientX - x, y: event.clientY - y, dx: 0, dy: 0 }
  auto.value = false
  push()
}
function drag(event: PointerEvent) {
  if (stick.value) {
    const { x, y } = box.value!.getBoundingClientRect()
    stick.value.dx = stickPull(event.clientX - x - stick.value.x)
    stick.value.dy = stickPull(event.clientY - y - stick.value.y)
  }
  push()
}
function release() {
  stick.value = undefined
  push()
}
/** The ball goes where the stick leans. */
function push() {
  if (!game) return
  game.controls.x = stick.value?.dx ?? 0
  game.controls.y = -(stick.value?.dy ?? 0)
}
const said = ref('')
const met = ref(false)
const blur = () => {
  held.clear()
  steer()
}
onBeforeUnmount(() => {
  gone = true
  clearTimeout(pause)
  cancelAnimationFrame(waiting)
  observers.forEach((one) => one.disconnect())
  game?.destroy()
})
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- The keys come from the canvas, which is an application, and go up to here from its buttons too. -->
  <section
    ref="box"
    class="game r-pane no-print"
    :class="[status, state.dusk && 'dusk', full && 'full']"
    :aria-label="texts.title"
    @keydown="key($event, true)"
    @keyup="key($event, false)"
    @focusout="blur"
  >
    <canvas
      ref="canvas"
      :tabindex="status === 'on' ? 0 : -1"
      :aria-label="texts.help"
      role="application"
      @pointerdown="grab"
      @pointermove="drag"
      @pointerup="release"
      @pointercancel="release"
    />
    <ViewTools v-if="status !== 'none'" class="hud top-3 right-3 sm:top-4 sm:right-4" :full="full" @full="widen" />
    <JourneyIntro v-if="status !== 'on'" :status="status" :asked="asked" @start="start" />
    <template v-else>
      <JourneyCard
        class="hud top-3 right-17 left-3 sm:top-4 sm:right-auto sm:left-4"
        :job="role"
        :done="state.done"
        :at-gate="state.atGate"
        @open="open"
      />
      <Transition name="card">
        <JourneyEnd v-if="state.done" v-model:said="said" v-model:met="met" @encore="game?.again()" />
      </Transition>
      <div v-if="!state.done" class="hud right-3 bottom-16 text-right sm:top-18 sm:right-4 sm:bottom-auto">
        <p class="pane pane-thick inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm tabular-nums">
          <strong class="text-highlighted">{{ state.collected.length }}</strong>/ {{ total }} {{ texts.skills }}
        </p>
        <p
          v-if="state.helpers"
          class="pane pane-thick mt-2 ml-auto w-fit rounded-full px-3.5 py-1.5 font-agent text-sm font-medium text-primary"
        >
          {{ texts.helpers }}
        </p>
      </div>
      <PlayKeys
        v-if="full && !state.done"
        class="lifted max-sm:hidden"
        :keys="[
          ['← ↑ ↓ →', keyNames.roll],
          [keyNames.space, keyNames.jump],
          ...(state.atGate ? [['↵', keyNames.open] as [string, string]] : []),
        ]"
        :touch="texts.touch"
      />
      <JourneyRail v-if="!state.done" class="hud rail pane pane-thick" :stops="stops" :stop="state.stop" @go="go" />
      <span v-if="stick" class="stick" :style="{ left: `${stick.x}px`, top: `${stick.y}px` }" aria-hidden="true"
        ><i :style="{ transform: `translate(${stick.dx * 26}px, ${stick.dy * 26}px)` }"
      /></span>
    </template>
  </section>
</template>

<style scoped>
.game {
  position: relative;
  height: min(78svh, 46rem);
  min-height: 30rem;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(var(--sky-a), var(--ground) 75%);
  box-shadow: inset 0 0 0 1px var(--ui-border);
}
.game::before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  background: linear-gradient(#050a1f, #16224f 70%, #4a2a4f);
  transition: opacity 2.2s;
}
.dusk::before {
  opacity: 1;
}
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: pan-y;
  outline: none;
  transition: opacity 0.4s;
}
.on canvas {
  touch-action: none;
  cursor: grab;
}
.on canvas:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: -3px;
}
.loading canvas {
  opacity: 0;
}
.hud {
  position: absolute !important;
  z-index: 2;
}
.full {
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
  color: var(--ui-text);
}
.full canvas:focus-visible {
  outline: none;
}
.lifted {
  bottom: 4.25rem;
}
.rail {
  left: 50%;
  bottom: 0.9rem;
  translate: -50% 0;
  display: flex;
  border-radius: 99px;
  padding: 0.3rem;
  max-width: calc(100% - 1.5rem);
}
.stick {
  position: absolute;
  width: 6rem;
  height: 6rem;
  margin: -3rem;
  border-radius: 50%;
  border: 2px solid rgb(255 255 255 / 0.7);
  background: rgb(255 255 255 / 0.16);
  pointer-events: none;
}
.stick i {
  position: absolute;
  inset: 1.6rem;
  border-radius: 50%;
  background: var(--person);
}
@media (prefers-reduced-motion: no-preference) {
  .card-enter-active,
  .card-leave-active {
    transition:
      opacity 0.25s,
      transform 0.35s cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  .card-enter-from {
    opacity: 0;
    transform: translateY(14px) scale(0.96);
  }
  .card-leave-to {
    opacity: 0;
  }
}
</style>
