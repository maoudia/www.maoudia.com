<script setup lang="ts">
// Back to the top of any page. The ring shows how far the reader is. It stands on the right, above Symbiose, until a person drags it somewhere else: that place is kept.
const { t } = useSite()
const { still } = useLook()
const asleep = useState('guide-asleep', () => false)
const share = ref(0)
const shown = ref(false)
let frame = 0
function read() {
  frame ||= requestAnimationFrame(() => {
    frame = 0
    const rest = document.documentElement.scrollHeight - innerHeight
    shown.value = scrollY > innerHeight * 0.8
    share.value = rest > 0 ? Math.min(1, scrollY / rest) : 0
  })
}
function up() {
  scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' })
  document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
}

/** Like the bubble of a messenger: it follows the finger, then sticks to the nearest side. The height is a share of the window, so that it stays inside when the window changes. */
const KEY = 'top-side'
const at = ref<{ side: 'left' | 'right'; y: number }>()
const held = ref<{ x: number; y: number }>()
const button = useTemplateRef('button')
let grab: { x: number; y: number; left: number; top: number } | undefined
let dragged = false
const within = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))
/** Never under the bar at the top, nor under the bar of pages of a phone. */
const high = (top: number) => within(top, 84, innerHeight - (innerWidth < 1024 ? 128 : 64))
function stick(side: 'left' | 'right', top: number) {
  // Symbiose is bigger: the button stands above it, or under it when there is no room.
  const face = document.querySelector('.guide .face')?.getBoundingClientRect()
  const same = face?.width && (face.x + face.width / 2 > innerWidth / 2 ? 'right' : 'left') === side
  let y = high(top)
  if (same && y + 56 > face.top && y < face.bottom + 8) y = face.top - 56 >= 84 ? face.top - 56 : high(face.bottom + 8)
  at.value = { side, y: y / (innerHeight - 48) }
  try {
    localStorage.setItem(KEY, JSON.stringify(at.value))
  } catch {
    /* Storage can be off. */
  }
}
const place = computed(() => {
  if (held.value) return { left: `${held.value.x}px`, top: `${held.value.y}px`, right: 'auto', bottom: 'auto' }
  if (at.value)
    return {
      left: at.value.side === 'left' ? '1rem' : 'calc(100% - 4rem)',
      top: `calc(${at.value.y} * (100dvh - 3rem))`,
      right: 'auto',
      bottom: 'auto',
    }
})
function take(event: PointerEvent) {
  dragged = false
  if (event.button) return
  const { left, top } = button.value!.getBoundingClientRect()
  grab = { x: event.clientX, y: event.clientY, left, top }
  button.value!.setPointerCapture(event.pointerId)
}
function carry(event: PointerEvent) {
  if (!grab) return
  const x = event.clientX - grab.x
  const y = event.clientY - grab.y
  if (held.value || Math.hypot(x, y) > 7) {
    dragged = true
    held.value = { x: within(grab.left + x, 0, innerWidth - 48), y: within(grab.top + y, 0, innerHeight - 48) }
  }
}
function drop() {
  grab = undefined
  const last = held.value
  if (!last) return
  held.value = undefined
  stick(last.x + 24 > innerWidth / 2 ? 'right' : 'left', last.y)
}
function nudge(event: KeyboardEvent) {
  if (!/^Arrow/.test(event.key)) return
  event.preventDefault()
  const { left, top } = button.value!.getBoundingClientRect()
  const side = left + 24 > innerWidth / 2 ? 'right' : 'left'
  stick(
    event.key === 'ArrowLeft' ? 'left' : event.key === 'ArrowRight' ? 'right' : side,
    top + (event.key === 'ArrowUp' ? -40 : event.key === 'ArrowDown' ? 40 : 0),
  )
}
const click = () => {
  if (dragged) dragged = false
  else up()
}
onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { side: string; y: number } | null
    if (saved) at.value = { side: saved.side === 'left' ? 'left' : 'right', y: within(Number(saved.y) || 0, 0.1, 1) }
  } catch {
    /* Storage can be off. */
  }
  addEventListener('scroll', read, { passive: true })
  read()
})
onBeforeUnmount(() => {
  removeEventListener('scroll', read)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <Transition name="up">
    <button
      v-if="shown"
      ref="button"
      type="button"
      class="top pane pane-thick pane-press no-print"
      :class="{ low: asleep, dragging: held }"
      :style="place"
      :aria-label="t.top"
      :data-hint="t.topMove"
      @click="click"
      @pointerdown="take"
      @pointermove="carry"
      @pointerup="drop"
      @pointercancel="drop"
      @keydown="nudge"
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21.5" pathLength="100" :style="{ strokeDashoffset: 100 - share * 100 }" /></svg
      ><UIcon name="i-lucide-arrow-up" class="size-5" />
    </button>
  </Transition>
</template>

<style scoped>
.top {
  position: fixed;
  z-index: 43;
  right: max(1rem, env(safe-area-inset-right));
  bottom: 10.5rem;
  touch-action: none;
  user-select: none;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  color: var(--ui-text-highlighted);
  cursor: pointer;
  --bg: var(--ui-bg);
  view-transition-name: top;
}
.low {
  bottom: 1.25rem;
}
.dragging {
  cursor: grabbing;
  scale: 1.1;
}
@media (prefers-reduced-motion: no-preference) {
  .top:not(.dragging) {
    transition:
      left 0.45s cubic-bezier(0.2, 1.3, 0.4, 1),
      top 0.45s cubic-bezier(0.2, 1.3, 0.4, 1),
      scale 0.2s;
  }
}
.top:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
svg {
  position: absolute;
  inset: 0;
  rotate: -90deg;
}
circle {
  fill: none;
  stroke: var(--person);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 100;
}
@media (max-width: 1023px) {
  .top {
    bottom: calc(11rem + env(safe-area-inset-bottom));
  }
  .low {
    bottom: calc(5rem + env(safe-area-inset-bottom));
  }
}
.top.up-enter-active,
.top.up-leave-active {
  transition:
    opacity 0.2s,
    translate 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.up-enter-from,
.up-leave-to {
  opacity: 0;
  translate: 0 1rem;
}
</style>
