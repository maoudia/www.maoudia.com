<script setup lang="ts">
// The large preview, with what the network hides drawn over it.
import type { Size } from '~/brand/model'

const props = defineProps<{
  label: string
  kind: StudioKind
  size: Size
  /** The format, when the preview shows what its network hides. */
  hides?: Format
  /** The profile picture that covers a corner of a banner. */
  picture: string
  /** A network cuts the square in a circle. */
  cropped: boolean
}>()
const canvas = useTemplateRef('canvas')
defineExpose({ canvas })
const photo = computed(() => {
  const { photo: place, w, h } = props.hides ?? {}
  if (!place || !w || !h) return
  const [x, y, radius] = place
  return {
    left: `${(x - radius) * 100}%`,
    top: `${(y - (radius * w) / h) * 100}%`,
    width: `${radius * 200}%`,
    backgroundImage: `url(${props.picture})`,
  }
})
const safe = computed(() => {
  const area = props.hides?.safe
  return area && { width: `${area[0] * 100}%`, height: `${area[1] * 100}%` }
})
</script>

<template>
  <div class="view pane r-pane">
    <div
      class="frame"
      :style="{
        aspectRatio: `${size.w} / ${size.h}`,
        maxWidth: `${kind === 'icon' ? 22 : (34 * size.w) / size.h}rem`,
      }"
    >
      <canvas ref="canvas" role="img" :aria-label="label" :class="kind === 'icon' && 'checks'" />
      <i v-if="cropped" class="crop" /><i v-if="photo" class="photo" :style="photo" /><i
        v-if="safe"
        class="safe"
        :style="safe"
      />
    </div>
  </div>
</template>

<style scoped>
.view {
  display: grid;
  place-items: center;
  min-height: 18rem;
  padding: clamp(0.75rem, 2.5vw, 2rem);
}
.frame {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 0.75rem;
  box-shadow: 0 1.5rem 3rem -1.5rem color-mix(in oklab, var(--shade) 90%, transparent);
}
.frame canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.photo,
.safe,
.crop {
  position: absolute;
  pointer-events: none;
}
.photo {
  aspect-ratio: 1;
  border-radius: 50%;
  background: center / cover;
  border: 3px solid #fff;
}
.safe {
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  border-radius: 0.5rem;
  box-shadow: 0 0 0 100rem #0f172a99;
  outline: 2px dashed #fff;
}
.crop {
  inset: 0;
  border-radius: 50%;
  box-shadow: 0 0 0 100rem #0f172a99;
}
</style>
