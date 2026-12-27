<script setup lang="ts">
import type { Face, Mood } from '~/scenes/face'

// The assistant of the visit. It answers questions and shows the way.
// It lives on the page: a person can put it anywhere, it takes a walk where nothing is written, and when it is not wanted it hides behind the right edge, shy.
const { lang, t } = useSite()
const { look, night, still } = useLook()
const route = useRoute()
const tour = useState('tour', () => false)
const shy = useState('guide-hidden', () => false)
const asleep = useState('guide-asleep', () => false)
const nap = useState('guide-nap', () => false)
const away = useState('guide-away', () => false)
const d = computed(() => t.value.guide)
const open = ref(false)
const tip = ref('')
const solid = ref(false)
const peek = ref(false)
const mood = ref<Mood>('idle')
const root = useTemplateRef('root')
const face = useTemplateRef('face')
const canvas = useTemplateRef('canvas')
let body: Face | undefined
let gone = false
let coming = false

// Where it stands: 0 is its corner, 1 is the other side of the window, leftwards and upwards.
const AT_KEY = 'guide-at'
const at = ref({ x: 0, y: 0 })
const room = ref({ w: 0, h: 0, face: 0, top: 0 })
const dragging = ref(false)
const walking = ref(false)
let placed = false
let dragged = false
let grab: { x: number; y: number; fromX: number; fromY: number } | undefined
function measure() {
  const box = face.value
  if (!box) return
  const small = innerWidth < 1024
  room.value = {
    w: innerWidth - box.offsetWidth - 32,
    h: innerHeight - box.offsetHeight - (small ? 80 : 16) - 84,
    face: box.offsetWidth,
    top: innerHeight - box.offsetHeight - (small ? 80 : 16),
  }
}
/** The panel needs height. Where there is none, it opens from the corner. */
const cramped = computed(() => {
  const top = room.value.top - at.value.y * room.value.h
  return Math.max(top - 72, room.value.top - top) < 480
})
const spot = computed(() => (open.value && cramped.value ? { x: 0, y: 0 } : at.value))
/** On its way to bed, or out of it: where, and how small. */
const nest = ref<{ x: number; y: number }>()
const move = computed(() =>
  nest.value
    ? { translate: `${nest.value.x}px ${nest.value.y}px`, scale: '0.28' }
    : {
        translate: `${Math.round(shy.value ? 16 + room.value.face * (peek.value ? 0.1 : 0.74) : -spot.value.x * room.value.w)}px ${Math.round(-spot.value.y * room.value.h)}px`,
      },
)
/** The bubble stays inside the window: pushed to the right when it would leave on the left, and under the head when there is no room above. */
const bubble = computed(() => {
  const wide = Math.min(open.value ? 384 : 256, innerWidth - 32)
  const left = innerWidth - 16 - room.value.face - spot.value.x * room.value.w + room.value.face - wide
  const top = room.value.top - spot.value.y * room.value.h
  const under = top < innerHeight - top - room.value.face * 1.12
  return {
    side: under ? 'under' : 'over',
    style: {
      right: `${Math.min(0, left - 16)}px`,
      maxHeight: `${Math.round(under ? innerHeight - top - room.value.face * 1.12 - 32 : top - (innerWidth < 1024 ? 16 : 88))}px`,
    },
  }
})
const keep = () => {
  try {
    localStorage.setItem(AT_KEY, JSON.stringify(at.value))
  } catch {
    /* Storage can be off. */
  }
}
const inside = (value: number) => Math.max(0, Math.min(1, value))
function take(event: PointerEvent) {
  if (event.button) return
  dragged = false
  grab = { x: event.clientX, y: event.clientY, fromX: at.value.x, fromY: at.value.y }
  face.value!.setPointerCapture(event.pointerId)
}
function carry(event: PointerEvent) {
  if (!grab) {
    if (!still()) body?.stroke()
    return
  }
  const x = event.clientX - grab.x
  const y = event.clientY - grab.y
  if (!dragging.value) {
    if (Math.hypot(x, y) < 7) return
    dragging.value = dragged = true
    shy.value = open.value = false
    tip.value = ''
  }
  at.value = {
    x: Math.max(-0.2, Math.min(1, grab.fromX - x / Math.max(1, room.value.w))),
    y: inside(grab.fromY - y / Math.max(1, room.value.h)),
  }
}
function drop() {
  grab = undefined
  if (!dragging.value) return
  dragging.value = false
  placed = true
  // Pushed behind the edge, it understands.
  if (at.value.x * room.value.w < -room.value.face * 0.3) {
    at.value = { x: 0, y: at.value.y }
    hide()
  } else {
    at.value = { ...at.value, x: inside(at.value.x) }
    body?.cheer()
  }
  keep()
}
function nudge(event: KeyboardEvent) {
  const step = { ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key]
  if (!step || open.value) return
  event.preventDefault()
  placed = true
  at.value = { x: inside(at.value.x + step[0]!), y: inside(at.value.y + step[1]!) }
  keep()
}

/** True when the assistant would cover something to read or to touch. */
function covers(x: number, y: number) {
  const left = innerWidth - 16 - room.value.face - x * room.value.w
  const top = room.value.top - y * room.value.h
  const size = room.value.face
  for (let i = 0; i < 9; i++) {
    const under = document
      .elementsFromPoint(left + (size * (i % 3)) / 2, top + (size * 1.12 * Math.floor(i / 3)) / 2)
      .find((one) => !root.value?.contains(one))
    if (
      under?.closest(
        'p, h1, h2, h3, h4, li, a, button, input, textarea, img, svg, canvas, video, figure, pre, table, label, header, nav, .pane, [role]:not(main):not([role="presentation"])',
      )
    )
      return true
  }
  return false
}
function go(x: number, y: number) {
  if (Math.hypot(x - at.value.x, y - at.value.y) < 0.02) return
  walking.value = true
  body?.watch(Math.sign(at.value.x - x), Math.sign(y - at.value.y) * 0.4)
  at.value = { x, y }
  later(() => {
    walking.value = false
  }, 2600)
}
const calm = () =>
  !still() &&
  !document.hidden &&
  !placed &&
  !shy.value &&
  !asleep.value &&
  !open.value &&
  !tip.value &&
  !grab &&
  !tour.value &&
  !away.value
let strolls: ReturnType<typeof setTimeout>[] = []
const later = (what: () => void, wait: number) => {
  strolls.push(setTimeout(what, wait))
}
/** A walk now and then, only with a mouse: on a phone every place is useful. */
function stroll() {
  strolls = []
  later(stroll, 22000 + Math.random() * 18000)
  if (!calm()) return
  for (let i = 0; i < 14; i++) {
    const x = Math.random() < 0.7 ? Math.round(Math.random()) : Math.random()
    const y = Math.random() * 0.9
    if (Math.hypot(x - at.value.x, y - at.value.y) > 0.2 && !covers(x, y)) {
      go(x, y)
      return
    }
  }
  body?.wink()
}
// The page moves under it: when text comes there, it goes back to its corner.
let settle: ReturnType<typeof setTimeout> | undefined
const scrolled = () => {
  clearTimeout(settle)
  settle = setTimeout(() => {
    if (calm() && (at.value.x || at.value.y) && covers(at.value.x, at.value.y)) go(0, 0)
  }, 250)
}
let leave: ReturnType<typeof setTimeout> | undefined
function near(value: boolean) {
  clearTimeout(leave)
  if (value) {
    if (shy.value && !peek.value) {
      peek.value = true
      wake()
      body?.wink()
    }
  } else
    leave = setTimeout(() => {
      peek.value = false
    }, 500)
}

/** The body in 3D comes after the page, and only on a machine that draws it well. A phone waits until it is asked. */
async function wake() {
  clearTimeout(rest)
  if (body) {
    body.run(!document.hidden && !asleep.value)
    solid.value = true
    return
  }
  if (coming || still() || !canvas.value) return
  coming = true
  const made = await createFace(canvas.value).catch(() => undefined)
  coming = false
  if (gone) {
    made?.destroy()
    return
  }
  if (!made) return
  body = made
  body.dress(night.value)
  body.run(!document.hidden && !asleep.value)
  solid.value = true
  relax()
  body.act(tip.value ? 'wave' : mood.value)
}
const seen = () => body?.run(solid.value && !document.hidden && !asleep.value)
/** On a phone, the picture comes back once the talk is over: a body in 3D that nobody watches slows the scroll and empties the battery. */
let rest: ReturnType<typeof setTimeout> | undefined
function relax() {
  clearTimeout(rest)
  if (matchMedia('(pointer: coarse)').matches)
    rest = setTimeout(() => {
      if (!open.value) {
        solid.value = false
        body?.run(false)
      }
    }, 3000)
}
watch(open, relax)
let timers: ReturnType<typeof setTimeout>[] = []
let raf = 0

/** One remark per page and per visit. */
function remark() {
  timers.forEach(clearTimeout)
  timers = []
  tip.value = ''
  const slug = route.path.replace(/^\/fr(?=\/)/, '').split('/')[1] ?? ''
  const text = slug ? d.value.tips[slug] : d.value.hello
  let seen: string[] = []
  try {
    seen = JSON.parse(sessionStorage.getItem('guide') ?? '[]')
  } catch {
    /* Storage can be off. */
  }
  // On a phone the remark would cover what a person is reading.
  if (!text || shy.value || asleep.value || seen.includes(slug) || open.value || innerWidth < 640) return
  timers.push(
    setTimeout(() => {
      if (open.value || tour.value || shy.value || asleep.value || dragging.value) return
      tip.value = text
      try {
        sessionStorage.setItem('guide', JSON.stringify([...seen, slug]))
      } catch {
        /* Storage can be off. */
      }
      timers.push(
        setTimeout(() => {
          tip.value = ''
        }, 8000),
      )
    }, 3500),
  )
}
function toggle() {
  if (dragged) {
    dragged = false
    return
  }
  if (shy.value) {
    shy.value = peek.value = false
    wake()
    body?.act('wave')
    return
  }
  open.value = !open.value
  tip.value = ''
  if (open.value) {
    wake()
    body?.act('wave')
  } else body?.wink()
}
/** The nearest bed that is on the screen: the one of the bar, or the one of the footer. */
function bed() {
  const box = face.value!
  const homeX = innerWidth - 16 - box.offsetWidth / 2
  const homeY = room.value.top + box.offsetHeight / 2
  const x = homeX - at.value.x * room.value.w
  const y = homeY - at.value.y * room.value.h
  const beds = [...document.querySelectorAll('[data-bed]')]
    .map((one) => one.getBoundingClientRect())
    .filter((one) => one.height && one.top >= 0 && one.bottom <= innerHeight)
    .map((one) => ({ x: one.x + Math.max(one.width, 34) / 2, y: one.y + one.height / 2 }))
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
  return beds[0] && { x: Math.round(beds[0].x - homeX), y: Math.round(beds[0].y - homeY) }
}
/** It closes its eyes and flies to its bed. */
function sleep() {
  if (asleep.value || nest.value) return
  open.value = false
  tip.value = ''
  peek.value = false
  measure()
  nest.value = bed()
  body?.nap()
  setTimeout(
    () => {
      asleep.value = true
      shy.value = false
      body?.run(false)
    },
    still() ? 0 : 1050,
  )
}
function hide() {
  open.value = false
  tip.value = ''
  peek.value = false
  shy.value = true
}
watch([shy, asleep], () => {
  try {
    if (asleep.value) localStorage.setItem('guide', 'asleep')
    else if (shy.value) localStorage.setItem('guide', 'off')
    else localStorage.removeItem('guide')
  } catch {
    /* Storage can be off. */
  }
})
// Before the page changes: the bed that was clicked is still there.
watch(
  asleep,
  (value) => {
    if (value) return
    measure()
    nest.value = bed()
    body?.run(true)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        nest.value = undefined
        measure()
        if (matchMedia('(pointer: fine)').matches) wake()
        body?.act('wave')
      }),
    )
  },
  { flush: 'sync' },
)
watch(nap, (value) => {
  if (value) {
    nap.value = false
    sleep()
  }
})
function visit() {
  open.value = false
  tour.value = true
}
const watchPointer = (event: PointerEvent) => {
  if (raf || still() || !face.value) return
  raf = requestAnimationFrame(() => {
    raf = 0
    const box = face.value?.getBoundingClientRect()
    if (!box) return
    const x = event.clientX - box.x - box.width / 2
    const y = event.clientY - box.y - box.height / 2
    const far = Math.hypot(x, y) || 1
    const reach = Math.min(1, far / 160)
    body?.watch((x / far) * reach, (-y / far) * reach)
  })
}
const keys = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    face.value?.focus()
  }
}
const outside = (event: PointerEvent) => {
  if (open.value && !root.value?.contains(event.target as Node)) open.value = false
}
watch(mood, (value) => body?.act(value))
watch(tip, (value) => {
  if (value) {
    body?.act('wave')
    body?.say(value)
  }
})
watch(look, () => body?.dress(night.value))
watch(
  () => route.path,
  () => {
    open.value = false
    remark()
  },
)
onMounted(() => {
  try {
    shy.value = localStorage.getItem('guide') === 'off'
    asleep.value = localStorage.getItem('guide') === 'asleep'
    const saved = JSON.parse(localStorage.getItem(AT_KEY) ?? 'null') as { x: number; y: number } | null
    if (saved) {
      at.value = { x: inside(Number(saved.x) || 0), y: inside(Number(saved.y) || 0) }
      placed = true
    }
  } catch {
    /* Storage can be off. */
  }
  measure()
  remark()
  if (matchMedia('(min-width: 1024px) and (pointer: fine)').matches) {
    ;('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(() =>
      setTimeout(() => {
        if (!asleep.value) wake()
      }, 1500),
    )
    later(stroll, 16000)
  }
  document.addEventListener('visibilitychange', seen)
  addEventListener('pointermove', watchPointer, { passive: true })
  addEventListener('keydown', keys)
  addEventListener('pointerdown', outside)
  addEventListener('resize', measure)
  addEventListener('scroll', scrolled, { passive: true })
})
onBeforeUnmount(() => {
  gone = true
  body?.destroy()
  ;[...timers, ...strolls].forEach(clearTimeout)
  clearTimeout(settle)
  clearTimeout(leave)
  clearTimeout(rest)
  cancelAnimationFrame(raf)
  document.removeEventListener('visibilitychange', seen)
  removeEventListener('pointermove', watchPointer)
  removeEventListener('keydown', keys)
  removeEventListener('pointerdown', outside)
  removeEventListener('resize', measure)
  removeEventListener('scroll', scrolled)
})
</script>

<template>
  <aside
    v-show="!away && !tour && !asleep"
    ref="root"
    class="guide no-print"
    :class="[/\/hello\//.test(route.path) && 'max-lg:hidden', { shy: shy && !nest, peek, dragging, walking }]"
    :style="move"
    :aria-label="d.name"
    @pointerenter="near(true)"
    @pointerleave="near(false)"
    @focusin="near(true)"
    @focusout="near(false)"
  >
    <Transition name="pop">
      <div v-if="open" id="guide-panel" class="pane pane-thick r-pane panel" :class="bubble.side" :style="bubble.style">
        <LazyGuidePanel
          @mood="mood = $event"
          @say="body?.say($event)"
          @hush="body?.hush()"
          @visit="visit"
          @hide="hide"
          @sleep="sleep"
        />
      </div>
      <p v-else-if="shy && peek" class="pane pane-thick r-pane tip over">{{ guideText[lang].shy }}</p>
      <p v-else-if="tip" class="pane pane-thick r-pane tip" :class="bubble.side" :style="bubble.style" role="status">
        {{ tip }}
      </p>
    </Transition>
    <button
      ref="face"
      type="button"
      :data-hint="shy ? 'call' : open ? undefined : 'guide'"
      class="face"
      :class="solid && 'solid'"
      :aria-label="shy ? d.show : open ? d.close : d.open"
      :aria-expanded="open"
      aria-controls="guide-panel"
      @click="toggle"
      @pointerdown="take"
      @pointermove="carry"
      @pointerup="drop"
      @pointercancel="drop"
      @keydown="nudge"
      @dragstart.prevent
    >
      <img src="/images/brand/avatar-small.webp" alt="" draggable="false" width="240" height="269" /><canvas
        ref="canvas"
        aria-hidden="true"
      />
    </button>
  </aside>
</template>

<style scoped>
.guide {
  position: fixed;
  right: max(1rem, env(safe-area-inset-right));
  bottom: max(1rem, env(safe-area-inset-bottom));
  z-index: 45;
  transition:
    translate 1.05s cubic-bezier(0.45, 0.05, 0.2, 1),
    scale 1.05s cubic-bezier(0.45, 0.05, 0.2, 1);
  view-transition-name: guide;
}
.walking {
  transition: translate 2.6s cubic-bezier(0.45, 0, 0.3, 1);
}
.dragging {
  transition: none;
}
/* Text can be under it: no see-through here. */
.panel,
.tip {
  --bg: var(--ui-bg);
}
.face {
  position: relative;
  display: block;
  touch-action: none;
  user-select: none;
  width: 7.5rem;
  aspect-ratio: 25 / 28;
  cursor: grab;
  border-radius: 2.5rem;
  transform-origin: 50% 90%;
  transition: transform 0.5s cubic-bezier(0.2, 1.6, 0.4, 1);
}
.dragging .face {
  cursor: grabbing;
  transform: scale(1.12) rotate(-5deg);
}
/* Shy: one eye and a hand behind the edge, then a little more when somebody comes near. */
.shy .face {
  transform: rotate(-22deg);
}
.shy.peek .face {
  transform: rotate(-7deg);
}
.face img,
.face canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.face canvas,
.solid img {
  visibility: hidden;
}
.solid canvas {
  visibility: visible;
}
.guide:not(.shy, .dragging) .face:hover {
  transform: scale(1.06);
}
.face:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 5px;
}
.panel,
.tip {
  position: absolute;
  right: 0;
}
.over {
  bottom: calc(100% + 0.6rem);
}
.under {
  top: calc(100% + 0.6rem);
}
.panel {
  width: min(24rem, calc(100vw - 2rem));
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 1.25rem;
}
.tip {
  width: max-content;
  max-width: 16rem;
  padding: 0.8rem 1.1rem;
  font-size: 0.95rem;
  font-weight: 550;
  color: var(--ui-text-highlighted);
}
.shy .tip {
  right: 30%;
  white-space: nowrap;
}
.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.2s,
    transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
  transform-origin: bottom right;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: scale(0.8) translateY(1rem);
}
/* Above the bar of pages. */
@media (max-width: 1023px) {
  .guide {
    bottom: calc(5rem + env(safe-area-inset-bottom));
  }
  .face {
    width: 4.5rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .face:not(.solid) img {
    animation: bob 2.4s ease-in-out infinite alternate;
  }
  @keyframes bob {
    to {
      transform: translateY(-5px);
    }
  }
  .walking .face {
    animation: step 0.42s ease-in-out infinite alternate;
  }
  @keyframes step {
    from {
      transform: rotate(-5deg);
    }
    to {
      transform: translateY(-7px) rotate(5deg);
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .guide,
  .face {
    transition: none;
  }
}
</style>
