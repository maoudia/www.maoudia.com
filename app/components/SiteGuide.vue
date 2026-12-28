<script setup lang="ts">
import type { Mood } from '~/scenes/face'

// The assistant of the visit. It answers questions and shows the way.
// It lives on the page: a person can put it anywhere, it takes a walk where nothing is written, and when it is not wanted it hides behind the right edge, shy.
const { lang, t } = useSite()
const { still } = useLook()
const route = useRoute()
const tour = useState('tour', () => false)
const away = useState('guide-away', () => false)
const { shy, asleep } = useGuideState()
const guide = computed(() => t.value.guide)
const open = ref(false)
const tip = ref('')
const peek = ref(false)
const mood = ref<Mood>('idle')
const flags: GuideFlags = { shy, asleep, open, peek, tip }
const root = useTemplateRef('root')
const face = useTemplateRef('face')
const canvas = useTemplateRef('canvas')

const { body, solid, wake } = useGuideBody(canvas, flags, mood)
useGuideEyes(face, body)
const place = useGuidePlace(face, flags)
const { placed, nest, bubble, move } = place
const { dragging, take, carry, drop, nudge, isHeld, endsDrag } = useGuideDrag(face, place, flags, {
  stroke: () => {
    if (!still()) body.value?.stroke()
  },
  cheer: () => body.value?.cheer(),
  hide,
})
/** Nobody needs it: it may take a walk. */
const isCalm = () =>
  ![placed, shy, asleep, open, tip, tour, away].some((one) => one.value) && !isHeld() && !still() && !document.hidden
const { walking } = useGuideWalk(root, place, body, isCalm)
const { remark } = useGuideRemark(flags, () => tour.value || dragging.value)
const { sleep } = useGuideSleep(face, place, { body, wake }, quiet)

/** It closes its panel and its bubble. */
function quiet() {
  open.value = false
  tip.value = ''
  peek.value = false
}
function hide() {
  quiet()
  shy.value = true
}
function visit() {
  open.value = false
  tour.value = true
}
function greet() {
  wake()
  body.value?.act('wave')
}
function toggle() {
  if (endsDrag()) return
  if (shy.value) {
    shy.value = peek.value = false
    greet()
    return
  }
  open.value = !open.value
  tip.value = ''
  if (open.value) greet()
  else body.value?.wink()
}

/** Shy, it comes out a little when somebody is near, and stays a moment after. */
let leaving: ReturnType<typeof setTimeout> | undefined
function comeNear() {
  clearTimeout(leaving)
  if (!shy.value || peek.value) return
  peek.value = true
  wake()
  body.value?.wink()
}
function goAway() {
  clearTimeout(leaving)
  leaving = setTimeout(() => {
    peek.value = false
  }, 500)
}

const button = computed(() => {
  if (shy.value) return { hint: 'call', label: guide.value.show }
  return open.value ? { hint: undefined, label: guide.value.close } : { hint: 'guide', label: guide.value.open }
})

function closeWithKey(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  face.value?.focus()
}
function closeOutside(event: PointerEvent) {
  if (open.value && !root.value?.contains(event.target as Node)) open.value = false
}

const STATE_KEY = 'guide'
watch([shy, asleep], () => {
  if (asleep.value) saveText(STATE_KEY, 'asleep')
  else saveText(STATE_KEY, shy.value ? 'off' : undefined)
})
watch(
  () => route.path,
  () => {
    open.value = false
    remark()
  },
)
onMounted(() => {
  const saved = savedText(STATE_KEY)
  shy.value = saved === 'off'
  asleep.value = saved === 'asleep'
  place.restore()
  place.measure()
  remark()
  addEventListener('keydown', closeWithKey)
  addEventListener('pointerdown', closeOutside)
})
onBeforeUnmount(() => {
  clearTimeout(leaving)
  removeEventListener('keydown', closeWithKey)
  removeEventListener('pointerdown', closeOutside)
})
</script>

<template>
  <aside
    v-show="!away && !tour && !asleep"
    ref="root"
    class="guide no-print"
    :class="[/\/hello\//.test(route.path) && 'max-lg:hidden', { shy: shy && !nest, peek, dragging, walking }]"
    :style="move"
    :aria-label="guide.name"
    @pointerenter="comeNear"
    @pointerleave="goAway"
    @focusin="comeNear"
    @focusout="goAway"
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
      :data-hint="button.hint"
      class="face"
      :class="solid && 'solid'"
      :aria-label="button.label"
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
