<script setup lang="ts">
// The covers as in Apple Music: one faces you, the others are folded on both sides.
const props = defineProps<{ books: Book[] }>()
const at = defineModel<number>({ required: true })
const root = useTemplateRef('root')
const shift = ref(0)
const held = ref(false)
const last = computed(() => props.books.length - 1)
/** Where a cover is, counted from the middle. It follows the finger, so it can be between two places. */
const off = (i: number) => i - at.value + shift.value
let from = 0
let before = 0
let speed = 0
let moved = false
let rolled = 0
const wide = () => root.value!.querySelector<HTMLElement>('.book')!.offsetWidth * 0.55
function grab(event: PointerEvent) {
  if (event.button) return
  from = before = event.clientX
  speed = 0
  moved = false
  held.value = true
}
function drag(event: PointerEvent) {
  if (!held.value) return
  const by = event.clientX - from
  if (!moved && Math.abs(by) < 6) return
  if (!moved) {
    moved = true
    root.value!.setPointerCapture(event.pointerId)
  }
  speed = speed * 0.6 + (event.clientX - before) * 0.4
  before = event.clientX
  shift.value = Math.max(at.value - last.value - 0.4, Math.min(at.value + 0.4, by / wide()))
}
function drop() {
  if (!held.value) return
  held.value = false
  const to = at.value - Math.round(shift.value + (speed * 4) / wide())
  shift.value = 0
  if (moved) go(to)
}
const go = (to: number) => {
  at.value = Math.max(0, Math.min(last.value, to))
}
/** The end of a drag is not a click. */
const choose = (i: number) => {
  if (!moved) go(i)
}
/** Two fingers to the side walk through the covers. Up and down still scroll the page. */
function wheel(event: WheelEvent) {
  if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
  event.preventDefault()
  rolled += event.deltaX
  const steps = Math.trunc(rolled / 50)
  if (steps) {
    rolled -= steps * 50
    go(at.value + steps)
  }
}
// The focus stays on the cover that faces the reader.
watch(at, async () => {
  if (!root.value?.contains(document.activeElement)) return
  await nextTick()
  root.value.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true })
})
</script>

<template>
  <div
    ref="root"
    class="flow"
    :class="{ held }"
    @pointerdown="grab"
    @pointermove="drag"
    @pointerup="drop"
    @pointercancel="drop"
    @wheel="wheel"
  >
    <button
      v-for="(one, i) in books"
      :key="one.title"
      type="button"
      class="book"
      :class="{ far: Math.abs(off(i)) > 7.5 }"
      :style="{ '--o': off(i), zIndex: 100 - Math.round(Math.abs(off(i)) * 2) }"
      :tabindex="i === at ? 0 : -1"
      :aria-current="i === at || undefined"
      :aria-label="`${one.title}, ${one.author}`"
      @click="choose(i)"
    >
      <img :src="coverOf(one)" alt="" width="240" height="320" draggable="false" />
    </button>
  </div>
</template>

<style scoped>
.flow {
  container-type: size;
  overflow: hidden;
  perspective: 56rem;
  perspective-origin: 50% 42%;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
}
.held {
  cursor: grabbing;
}
/* --c goes from -1 to 1 near the middle: the cover turns while it leaves its place, then it only slides. */
.book {
  --w: min(13.5rem, 46cqi, 56cqh);
  --c: clamp(-1, var(--o), 1);
  --far: max(var(--c), -1 * var(--c));
  position: absolute;
  top: 46%;
  left: 50%;
  width: var(--w);
  margin: calc(var(--w) * -0.667) 0 0 calc(var(--w) * -0.5);
  cursor: inherit;
  transform: translateX(calc(var(--w) * (var(--c) * 0.52 + var(--o) * 0.3)))
    translateZ(calc(var(--w) * -0.7 * var(--far))) rotateY(calc(var(--c) * -58deg));
  transition:
    transform 0.55s cubic-bezier(0.22, 0.8, 0.24, 1),
    opacity 0.4s,
    visibility 0.4s;
  -webkit-box-reflect: below 3px linear-gradient(transparent 72%, #00000040);
}
.held .book {
  transition: none;
}
.far {
  visibility: hidden;
  opacity: 0;
}
.book img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border-radius: 0.5rem;
  box-shadow:
    0 1rem 2rem -0.8rem var(--shade),
    0 0 0 1px #ffffff2e;
  pointer-events: none;
}
.book:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 4px;
  border-radius: 0.6rem;
}
@media (prefers-reduced-motion: reduce) {
  .book {
    transition: none;
  }
}
</style>
