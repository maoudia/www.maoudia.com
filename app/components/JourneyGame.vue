<script setup lang="ts">
import type { Face, Place } from '~/utils/face'
import type { Journey, JourneyState } from '~/utils/journey'

const { t, lang, to } = useSite()
const { look, night, still } = useLook()
const { data: roles } = await useRoles()
const d = computed(() => pageText[lang.value].journey)
const years = (role: RolePage) => {
  const [a, b] = [role.start.slice(0, 4), role.end?.slice(0, 4)]
  return !b
    ? `${new Intl.DateTimeFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${role.start}-01`))} →`
    : a === b
      ? a
      : `${a} – ${b}`
}
const stops = computed(() => [
  { id: 'start', title: d.value.start, years: d.value.start, world: 'start' as const, gems: [] },
  ...(roles.value ?? []).map((role) => ({
    id: roleId(role.path),
    title: role.title,
    years: years(role),
    world: role.world,
    gems: role.brings.map((one) => one.name),
  })),
  { id: 'next', title: d.value.next, years: d.value.next, world: 'gate' as const, gems: [] },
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
const status = ref<'loading' | 'ready' | 'on' | 'none'>('loading'),
  asked = ref<'play' | 'watch'>()
const auto = ref(false)
const total = ref(0)
const box = useTemplateRef('box'),
  { full, enlarge } = useFullScreen(box),
  k = computed(() => t.value.closer.keys)
async function widen(on: boolean) {
  enlarge(on)
  await nextTick()
  canvas.value?.focus({ preventScroll: true })
}
const canvas = useTemplateRef('canvas')
const role = computed(() => (state.value.stop > 0 ? roles.value?.[state.value.stop - 1] : undefined))
let game: Journey | undefined,
  visible = true
let gone = false
let pause: ReturnType<typeof setTimeout> | undefined
const observers: { disconnect: () => void }[] = []

onMounted(async () => {
  const { createJourney } = await import('~/utils/journey')
  await document.fonts.ready
  if (gone) return
  game =
    createJourney(
      canvas.value!,
      stops.value,
      d.value.sky,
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
    visible = entry!.isIntersecting
    game?.run(visible)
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
const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, 1],
  KeyW: [0, 1],
  ArrowDown: [0, -1],
  KeyS: [0, -1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
}
function steer() {
  if (!game) return
  game.controls.x = [...held].reduce((sum, key) => sum + KEYS[key]![0], 0)
  game.controls.y = [...held].reduce((sum, key) => sum + KEYS[key]![1], 0)
  if (held.size) auto.value = false
}
function key(event: KeyboardEvent, down: boolean) {
  // On a button, Space and Enter belong to the button.
  if (
    !game ||
    status.value !== 'on' ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    ((event.code === 'Space' || event.code === 'Enter') && event.target !== canvas.value)
  )
    return
  if (event.code === 'Enter') {
    if (down && state.value.atGate) open()
    return
  }
  if (event.code === 'Space') {
    event.preventDefault()
    if (down) game.controls.jump = true
    return
  }
  if (!KEYS[event.code]) return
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
function drag(event: PointerEvent, kind: 'down' | 'move' | 'up') {
  if (!game || status.value !== 'on') return
  const rect = box.value!.getBoundingClientRect()
  if (kind === 'down') {
    canvas.value!.setPointerCapture(event.pointerId)
    stick.value = { x: event.clientX - rect.x, y: event.clientY - rect.y, dx: 0, dy: 0 }
    auto.value = false
  } else if (kind === 'up') stick.value = undefined
  else if (stick.value) {
    const pull = (v: number) => Math.max(-1, Math.min(1, v / 55))
    stick.value.dx = pull(event.clientX - rect.x - stick.value.x)
    stick.value.dy = pull(event.clientY - rect.y - stick.value.y)
  }
  game.controls.x = stick.value?.dx ?? 0
  game.controls.y = -(stick.value?.dy ?? 0)
}
// At the end, the assistant is the one who speaks.
let host: Face | undefined
const away = useState('guide-away', () => false)
watch(
  () => state.value.done,
  (done) => {
    away.value = done
  },
)
onBeforeUnmount(() => {
  away.value = false
})
const said = ref('')
function greet(face: Face) {
  host = face
  face.say(`${d.value.doneTitle}. ${d.value.doneText}`)
}
function poke(place: Place) {
  said.value = d.value.pokes[place]
  host?.hush()
  host?.say(said.value)
}
/** The portrait arrives after the assistant, and its ring closes. */
const met = ref(false)
watch(
  () => state.value.done,
  (done) => {
    if (done)
      setTimeout(
        () => {
          met.value = true
        },
        still() ? 0 : 700,
      )
  },
)
function encore() {
  game?.again()
  host?.cheer()
}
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
  <section
    ref="box"
    class="game r-pane no-print"
    :class="[status, state.dusk && 'dusk', full && 'full']"
    :aria-label="d.title"
    @keydown="key($event, true)"
    @keyup="key($event, false)"
    @focusout="blur"
  >
    <canvas
      ref="canvas"
      :tabindex="status === 'on' ? 0 : -1"
      :aria-label="d.help"
      role="application"
      @pointerdown="drag($event, 'down')"
      @pointermove="drag($event, 'move')"
      @pointerup="drag($event, 'up')"
      @pointercancel="drag($event, 'up')"
    />
    <ViewTools v-if="status !== 'none'" class="hud top-3 right-3 sm:top-4 sm:right-4" :full="full" @full="widen" />
    <template v-if="status !== 'on'">
      <div class="intro">
        <div class="pane pane-thick r-pane max-w-md p-6 sm:p-8">
          <h2 class="display text-3xl sm:text-4xl">{{ d.title }}</h2>
          <p class="mt-3 text-toned">{{ status === 'none' ? d.none : d.text }}</p>
          <div v-if="status !== 'none'" class="mt-6 flex flex-wrap gap-2.5">
            <UButton
              :label="d.play"
              size="xl"
              color="secondary"
              icon="i-lucide-gamepad-2"
              :loading="asked === 'play'"
              class="text-(--ui-color-neutral-950)"
              @click="start('play')"
            />
            <UButton
              :label="d.watch"
              size="xl"
              color="neutral"
              variant="outline"
              :loading="asked === 'watch'"
              @click="start('watch')"
            />
          </div>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="hud top-3 right-17 left-3 sm:top-4 sm:right-auto sm:left-4" aria-live="polite">
        <Transition name="card" mode="out-in">
          <span v-if="state.done" key="done" />
          <div v-else-if="state.atGate" key="gate" class="pane pane-thick r-pane w-72 max-w-full p-5 sm:w-88">
            <p class="display text-2xl">{{ d.gateTitle }}</p>
            <p class="mt-2 text-sm text-toned">{{ d.gateText }}</p>
            <UButton
              :label="d.open"
              color="secondary"
              size="lg"
              class="mt-4 text-(--ui-color-neutral-950)"
              @click="open"
            />
          </div>
          <div v-else-if="role" :key="role.path" class="pane pane-thick r-pane w-72 max-w-full p-5 sm:w-88">
            <p class="text-xs font-medium text-muted">{{ period(role, lang) }}</p>
            <p class="display mt-1 text-xl">{{ role.title }}</p>
            <p class="text-sm text-toned">{{ role.company }}</p>
            <p class="mt-2 text-sm max-sm:hidden">{{ role.summary }}</p>
            <ULink
              :to="`${lang === 'fr' ? '/fr' : ''}/experience/#${roleId(role.path)}`"
              class="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-4"
              >{{ d.more }}</ULink
            >
          </div>
          <p v-else key="help" class="pane pane-thick r-pane px-4 py-2.5 text-sm text-toned">
            <span class="max-sm:hidden">{{ d.keys }}</span
            ><span class="sm:hidden">{{ d.touch }}</span>
          </p>
        </Transition>
      </div>
      <Transition name="card">
        <div v-if="state.done" class="end">
          <div class="both">
            <Avatar3d :label="d.face" class="host" @press="poke" @ready="greet" />
            <NuxtLink :to="to('hello/')" class="me" :aria-label="d.me"
              ><PortraitRing :filled="met ? 100 : 0" :seen="met" /><span class="chip">{{ d.me }}</span></NuxtLink
            >
          </div>
          <div class="pane pane-thick r-pane talk">
            <p class="display text-2xl sm:text-3xl" aria-live="polite">{{ said || d.doneTitle }}</p>
            <p class="mt-2 text-toned">{{ d.doneText }}</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <UButton
                :to="to('hello/')"
                :label="d.call"
                color="secondary"
                size="lg"
                class="text-(--ui-color-neutral-950)"
                icon="i-lucide-mail"
              /><UButton
                :label="d.encore"
                icon="i-lucide-sparkles"
                color="neutral"
                variant="ghost"
                size="lg"
                @click="encore"
              />
            </div>
          </div>
        </div>
      </Transition>
      <div v-if="!state.done" class="hud right-3 bottom-16 text-right sm:top-18 sm:right-4 sm:bottom-auto">
        <p class="pane pane-thick inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm tabular-nums">
          <strong class="text-highlighted">{{ state.collected.length }}</strong
          >/ {{ total }} {{ d.skills }}
        </p>
        <p
          v-if="state.helpers"
          class="pane pane-thick mt-2 ml-auto w-fit rounded-full px-3.5 py-1.5 font-agent text-sm font-medium text-primary"
        >
          {{ d.helpers }}
        </p>
      </div>
      <PlayKeys
        v-if="full && !state.done"
        class="lifted max-sm:hidden"
        :keys="[['← ↑ ↓ →', k.roll], [k.space, k.jump], ...(state.atGate ? [['↵', k.open] as [string, string]] : [])]"
        :touch="d.touch"
      />
      <nav v-if="!state.done" class="hud rail pane pane-thick" :aria-label="d.stops">
        <button
          v-for="(stop, i) in stops"
          :key="stop.id"
          type="button"
          :aria-current="state.stop === i ? 'step' : undefined"
          @click="go(i)"
        >
          <span class="dot" /><span class="max-sm:sr-only">{{ stop.years }}</span>
        </button>
      </nav>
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
.intro {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: clamp(1rem, 3vw, 2.25rem);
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
.end {
  position: absolute;
  z-index: 2;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1.25rem;
}
.both {
  display: flex;
  align-items: center;
  flex: none;
}
.host {
  flex: none;
  height: min(18rem, 40svh);
}
.me {
  position: relative;
  flex: none;
  width: min(14rem, 31svh);
  margin-inline: -0.5rem 1rem;
  border-radius: 50%;
  background: radial-gradient(circle, #0b1838 55%, #0b1838cc 68%, transparent 71%);
  transition: scale 0.4s cubic-bezier(0.2, 1.6, 0.4, 1);
}
.me:hover {
  scale: 1.05;
}
.me:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 6px;
}
.me :deep(.loop) {
  transition: stroke-dashoffset 1.9s cubic-bezier(0.4, 0, 0.2, 1);
}
.chip {
  position: absolute;
  left: 50%;
  bottom: -0.35rem;
  translate: -50% 0;
  padding: 0.4rem 1rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 650;
  white-space: nowrap;
  color: #1a0d02;
  background: #ff9a55;
  box-shadow: 0 0 1.6rem #ff8a3d90;
}
.talk {
  max-width: 27rem;
  padding: 1.4rem 1.6rem;
}
@media (max-width: 639px) {
  .end {
    flex-direction: column;
    gap: 0;
    padding: 0.75rem 0.75rem 1.25rem;
  }
  .host {
    height: 9.5rem;
  }
  .me {
    width: 7.5rem;
    margin-inline: 0.25rem;
  }
  .chip {
    font-size: 0.75rem;
    padding: 0.25rem 0.75rem;
  }
  .both {
    margin-bottom: 0.5rem;
  }
  .talk {
    padding: 1.1rem 1.2rem;
  }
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
.rail button {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.7rem;
  min-height: 2.25rem;
  min-width: 2.25rem;
  justify-content: center;
  font-size: 0.8125rem;
  white-space: nowrap;
  color: var(--ui-text-toned);
  border-radius: 99px;
  cursor: pointer;
}
.rail button[aria-current] {
  background: var(--ui-secondary);
  color: var(--ui-color-neutral-950);
  font-weight: 600;
}
.rail button:focus-visible {
  outline: 2px solid var(--ui-primary);
}
.dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: currentColor;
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
@media (min-width: 640px) and (max-width: 900px) {
  .rail button {
    padding-inline: 0.4rem;
  }
  .dot {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .me,
  .me :deep(.loop) {
    transition: none;
  }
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
