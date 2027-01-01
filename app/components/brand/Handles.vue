<script setup lang="ts">
// Over the picture: the frame of what is chosen, its corners, and the handle that turns it. The keyboard does the same.
import { cleanSize, cleanTurn, gripOf, isCover, zoomFrame, type Frame, type Layer, type Sides } from '~/brand/layers'
import type { Zoom } from '~/brand/sheet'

const props = defineProps<{
  frames: readonly Frame[]
  layers: readonly Layer[]
  full: Sides
  zoom: Zoom
  crop: boolean
}>()
const emit = defineEmits<{ place: [part: Partial<Layer>]; remove: [] }>()
const chosen = defineModel<string>('chosen', { required: true })
const { lang } = useSite()
const text = computed(() => editorText[lang.value])
const board = useTemplateRef('board')
const layer = computed(() => props.layers.find(({ id }) => id === chosen.value))
/** As they are seen: an icon that needs room shrinks all but a photo that fills it. */
const seen = computed(() =>
  props.frames.map((frame) => {
    const one = props.layers.find(({ id }) => id === frame.id)
    return one && isCover(one) ? frame : zoomFrame(frame, props.zoom)
  }),
)
const frame = computed(() => seen.value.find(({ id }) => id === chosen.value))
const { lines, held, down, drag, up, tap } = useHandles(
  board,
  () => ({ frames: seen.value, layer: layer.value, full: props.full, zoom: props.zoom.by }),
  {
    pick: (id) => {
      chosen.value = id
    },
    place: (part) => emit('place', part),
  },
)

const share = (value: number) => `${value * 100}%`
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const
const corners = computed(() => {
  const { value: one } = frame
  if (!one) return []
  // Around something small, the corners step aside: a finger still takes the middle.
  const { clientWidth = 0, clientHeight = 0 } = board.value ?? {}
  const away = Math.min(one.w * clientWidth, one.h * clientHeight) < 88 ? 0.85 : 0
  return CORNERS.map((corner, i) => {
    const { x, y } = gripOf(one, corner, props.full)
    // The cursor shows the diagonal that the hand follows.
    const turn = (((one.turn + (i % 2 ? -45 : 45)) % 180) + 180) % 180
    const aside = `rotate(${one.turn}deg) translate(${corner[0] * away}rem, ${corner[1] * away}rem)`
    return { left: share(x), top: share(y), transform: aside, cursor: turn > 90 ? 'nesw-resize' : 'nwse-resize' }
  })
})
const EDGES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const
const edges = computed(() => {
  const { value: one } = frame
  if (!one) return []
  return EDGES.map((edge, i) => {
    const { x, y } = gripOf(one, edge, props.full)
    const along = (((one.turn + (i % 2 ? 90 : 0)) % 180) + 180) % 180
    const cursor = along > 45 && along < 135 ? 'ew-resize' : 'ns-resize'
    return { left: share(x), top: share(y), rotate: `${one.turn + (i % 2 ? 90 : 0)}deg`, cursor }
  })
})
/** Above the frame; under it when there is no room, inside when it fills the picture. */
const turner = computed(() => {
  const { value: one } = frame
  if (!one || !layer.value || isCover(layer.value)) return
  const [top, foot] = [gripOf(one, [0, -1], props.full), gripOf(one, [0, 1], props.full)]
  const free = (y: number) => y > 0.12 && y < 0.88
  const under = !free(top.y) && free(foot.y)
  const away = free(top.y) || under ? 1 : -1
  const at = under ? foot : top
  return {
    left: share(at.x),
    top: share(at.y),
    transform: `rotate(${one.turn}deg) translateY(${(under ? 1 : -1) * away * 1.9}rem)`,
  }
})

const KEYS: Record<string, (one: Layer, far: number) => Partial<Layer>> = {
  ArrowLeft: ({ x }, far) => ({ x: x - far }),
  ArrowRight: ({ x }, far) => ({ x: x + far }),
  ArrowUp: ({ y }, far) => ({ y: y - far }),
  ArrowDown: ({ y }, far) => ({ y: y + far }),
  '+': (one) => ({ size: cleanSize(one, one.size * 1.06) }),
  '=': (one) => ({ size: cleanSize(one, one.size * 1.06) }),
  '-': (one) => ({ size: cleanSize(one, one.size / 1.06) }),
  '[': ({ turn }) => ({ turn: cleanTurn(turn - 5) }),
  ']': ({ turn }) => ({ turn: cleanTurn(turn + 5) }),
}
const REMOVE = ['Delete', 'Backspace']
function apply(one: Layer, { key, shiftKey }: KeyboardEvent) {
  if (REMOVE.includes(key)) {
    emit('remove')
    return
  }
  const part = KEYS[key]!(one, shiftKey ? 0.05 : 0.01)
  emit('place', isCover(one) ? { ...part, turn: 0 } : part)
}
function press(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.key === 'Escape') chosen.value = ''
  if (!(event.key in KEYS) && !REMOVE.includes(event.key)) return
  event.preventDefault()
  // With nothing chosen, the keys take what is in front.
  if (!layer.value) chosen.value = seen.value.at(-1)?.id ?? ''
  if (layer.value) apply(layer.value, event)
}
</script>

<template>
  <!-- A picture to edit has no native element: the group takes the keys, the panel of the layers does the same with buttons and dials. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    ref="board"
    class="board"
    :class="held && 'held'"
    role="group"
    tabindex="0"
    :aria-label="text.board"
    @pointerdown="down"
    @pointermove="drag"
    @pointerup="up"
    @pointercancel="up"
    @click="tap"
    @keydown="press"
  >
    <i v-if="lines.x" class="line down" /><i v-if="lines.y" class="line across" />
    <template v-if="frame">
      <i
        class="sel"
        :style="{
          left: share(frame.x),
          top: share(frame.y),
          width: share(frame.w),
          height: share(frame.h),
          rotate: `${frame.turn}deg`,
        }"
      />
      <template v-if="crop"
        ><i v-for="(edge, i) in edges" :key="i" class="grip edge" data-grip="crop" :data-side="i" :style="edge"
      /></template>
      <template v-else>
        <i v-if="turner" class="grip turn" data-grip="turn" :style="turner"
          ><UIcon name="i-lucide-rotate-cw" class="pointer-events-none"
        /></i>
        <i v-for="(corner, i) in corners" :key="i" class="grip" data-grip="size" :style="corner" />
      </template>
    </template>
  </div>
</template>

<style scoped>
.board {
  position: absolute;
  inset: 0;
  border-radius: 0.75rem;
  cursor: default;
  user-select: none;
  -webkit-user-select: none;
}
.board:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 4px;
}
.sel {
  position: absolute;
  translate: -50% -50%;
  outline: 2px solid #fff;
  box-shadow:
    0 0 0 3.5px #1d4ed8,
    inset 0 0 0 1px #1d4ed8;
  border-radius: 2px;
  cursor: grab;
  touch-action: none;
}
.held .sel {
  cursor: grabbing;
}
/* A small dot to see, a large one to take. */
.grip {
  position: absolute;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  margin: -1.25rem 0 0 -1.25rem;
  border-radius: 50%;
  touch-action: none;
}
.grip::before {
  content: '';
  grid-area: 1 / 1;
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 50%;
  background: #fff;
  box-shadow:
    0 0 0 2px #1d4ed8,
    0 2px 6px #0206184d;
}
.edge::before {
  width: 2rem;
  height: 0.5rem;
  border-radius: 99px;
}
.turn {
  cursor: grab;
}
.turn::before {
  width: 1.6rem;
  height: 1.6rem;
}
.turn > * {
  grid-area: 1 / 1;
  z-index: 1;
  width: 0.95rem;
  height: 0.95rem;
  color: #1d4ed8;
}
.held .turn {
  cursor: grabbing;
}
.line {
  position: absolute;
  background: #ff6900;
  box-shadow: 0 0 0 0.5px #fff;
  pointer-events: none;
}
.down {
  inset-block: 0;
  left: 50%;
  width: 1.5px;
}
.across {
  inset-inline: 0;
  top: 50%;
  height: 1.5px;
}
</style>
