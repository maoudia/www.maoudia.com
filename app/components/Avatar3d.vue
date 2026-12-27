<script setup lang="ts">
// The assistant, alone: on the brand page and at the end of the road. A touch makes it react, a stroke makes it happy.
import type { Face, Place } from '~/scenes/face'

const props = defineProps<{ label: string; zoom?: number }>()
const emit = defineEmits<{ press: [Place]; ready: [Face] }>()
const { look, night, still } = useLook()
const canvas = useTemplateRef('canvas')
const solid = ref(false)
let face: Face | undefined
let gone = false
let seen: IntersectionObserver | undefined
let last = 0
let shown = false
const run = () => face?.run(shown && !document.hidden && !still())
function follow(event: PointerEvent) {
  const box = canvas.value?.getBoundingClientRect()
  if (!box || !face || still()) return
  const x = event.clientX - box.x - box.width / 2
  const y = event.clientY - box.y - box.height * 0.42
  face.watch(x / Math.max(260, box.width), -y / Math.max(260, box.height))
}
function stroke(event: PointerEvent) {
  const now = performance.now()
  if (now - last < 60) return
  last = now
  if (Math.abs(event.movementX) + Math.abs(event.movementY) > 6) face?.stroke()
}
function press(event: MouseEvent) {
  const box = canvas.value!.getBoundingClientRect()
  const place = event.detail
    ? placeAt((event.clientX - box.x) / box.width, (event.clientY - box.y) / box.height)
    : 'mouth'
  face?.poke(place)
  emit('press', place)
}
onMounted(async () => {
  const made = await createFace(canvas.value!, { zoom: props.zoom }).catch(() => undefined)
  if (gone) {
    made?.destroy()
    return
  }
  if (!made) return
  face = made
  face.dress(night.value)
  solid.value = true
  if (still()) face.still()
  else face.act('wave')
  seen = new IntersectionObserver(([entry]) => {
    shown = entry!.isIntersecting
    run()
  })
  seen.observe(canvas.value!)
  addEventListener('pointermove', follow, { passive: true })
  document.addEventListener('visibilitychange', run)
  emit('ready', face)
})
watch(look, () => {
  face?.dress(night.value)
  run()
})
onBeforeUnmount(() => {
  gone = true
  seen?.disconnect()
  removeEventListener('pointermove', follow)
  document.removeEventListener('visibilitychange', run)
  face?.destroy()
})
</script>

<template>
  <button type="button" class="avatar" :aria-label="props.label" @click="press" @pointermove="stroke">
    <img v-if="!solid" src="/images/brand/avatar-3d.webp" alt="" width="800" height="896" /><canvas
      ref="canvas"
      :class="!solid && 'hide'"
      aria-hidden="true"
    />
  </button>
</template>

<style scoped>
.avatar {
  position: relative;
  display: block;
  aspect-ratio: 25 / 28;
  cursor: pointer;
  border-radius: var(--r);
  touch-action: manipulation;
}
.avatar:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 4px;
}
canvas,
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.hide {
  visibility: hidden;
}
</style>
