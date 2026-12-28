<script setup lang="ts">
// A drawing that can be looked at closely: buttons, Ctrl and the wheel, drag to move, and the whole window.
const root = useTemplateRef('root')
const view = useTemplateRef('view')
const { full, enlarge } = useFullScreen(root)
const zoom = ref(1)
const held = ref(false)
const tall = ref(0)
async function zoomBy(by: number, x?: number, y?: number) {
  const el = view.value!
  const old = zoom.value
  const now = Math.min(6, Math.max(1, old * by))
  if (old === 1 && !full.value) tall.value = el.offsetHeight
  const atX = x ?? el.clientWidth / 2
  const atY = y ?? el.clientHeight / 2
  const left = (el.scrollLeft + atX) / old
  const top = (el.scrollTop + atY) / old
  zoom.value = now < 1.02 ? 1 : now
  await nextTick()
  el.scrollTo(left * zoom.value - atX, top * zoom.value - atY)
}
/** The wheel alone scrolls the page. In the whole window it zooms. */
function wheel(event: WheelEvent) {
  if (!event.ctrlKey && !event.metaKey && !full.value) return
  event.preventDefault()
  const at = view.value!.getBoundingClientRect()
  zoomBy(Math.exp(-event.deltaY * (event.ctrlKey ? 0.012 : 0.0025)), event.clientX - at.x, event.clientY - at.y)
}
// A finger already scrolls the frame: only the mouse needs a drag.
function down(event: PointerEvent) {
  if (event.pointerType === 'mouse' && event.button === 0 && zoom.value > 1) {
    held.value = true
    view.value!.setPointerCapture(event.pointerId)
  }
}
function move(event: PointerEvent) {
  if (held.value) view.value!.scrollBy(-event.movementX, -event.movementY)
}
function fill(on: boolean) {
  zoom.value = 1
  enlarge(on)
}
</script>

<template>
  <div ref="root" class="zoom-frame" :class="{ full }" :style="{ '--zoom': zoom }">
    <div
      ref="view"
      class="view"
      :class="zoom > 1 && (held ? 'cursor-grabbing' : 'cursor-grab')"
      :tabindex="zoom > 1 ? 0 : undefined"
      :style="zoom > 1 && !full ? { height: `${tall}px` } : undefined"
      @wheel="wheel"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="held = false"
      @pointercancel="held = false"
    >
      <div class="sheet-of"><slot /></div>
    </div>
    <ViewTools class="tools no-print" :zoom="zoom" :max="6" :full="full" @zoom="zoomBy" @fit="zoom = 1" @full="fill"
      ><slot name="tools"
    /></ViewTools>
  </div>
</template>

<style scoped>
.zoom-frame {
  position: relative;
}
.view {
  overflow: auto;
  scrollbar-width: thin;
  overscroll-behavior: contain;
}
.sheet-of {
  width: calc(var(--zoom) * 100%);
  height: 100%;
}
.tools {
  margin: 0.75rem 0 0 auto;
}
.full {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  border: 0;
  padding: 1rem;
  background: var(--ui-bg);
  color: var(--ui-text);
}
.full .view {
  height: 100%;
}
.full .sheet-of {
  height: calc(var(--zoom) * 100%);
}
.full .tools {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  margin: 0;
}
</style>
