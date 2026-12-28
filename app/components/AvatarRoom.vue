<script setup lang="ts">
// Symbiose with the whole window to itself, and keys to play with it.
import type { Face, Place } from '~/scenes/face'

const props = defineProps<{ label: string }>()
const { t } = useSite()
const words = computed(() => t.value.closer.keys)
const root = useTemplateRef('root')
const eye = { x: 0, y: 0 }
let face: Face | undefined
function meet(one: Face) {
  face = one
}
const look = (x: number, y: number) => {
  eye.x = Math.max(-1, Math.min(1, eye.x + x))
  eye.y = Math.max(-1, Math.min(1, eye.y + y))
  face?.watch(eye.x, eye.y)
}
const pokes = Object.fromEntries(
  (['eyes', 'mouth', 'top', 'side', 'hands'] satisfies Place[]).flatMap((place, i) =>
    [`Digit${i + 1}`, `Numpad${i + 1}`].map((key) => [key, () => face?.poke(place)]),
  ),
)
const { full, enlarge } = useFullScreen(root, {
  ArrowLeft: () => look(-0.5, 0),
  ArrowRight: () => look(0.5, 0),
  ArrowUp: () => look(0, 0.5),
  ArrowDown: () => look(0, -0.5),
  ...pokes,
})
</script>

<template>
  <div ref="root" class="room" :class="{ full }">
    <Avatar3d :label="props.label" class="who" @ready="meet" />
    <ViewTools class="tools no-print" :full="full" @full="enlarge" />
    <PlayKeys
      v-if="full"
      :keys="[
        ['1 2 3 4 5', words.touch],
        ['← ↑ ↓ →', words.look],
      ]"
      :touch="props.label"
    />
  </div>
</template>

<style scoped>
.room {
  position: relative;
}
.who {
  width: 100%;
  max-width: 20rem;
  margin: 0 auto;
}
.tools {
  position: absolute;
  top: 0;
  right: 0;
}
.full {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: linear-gradient(140deg, var(--person-soft), var(--agent-soft)), var(--ui-bg);
}
.full .who {
  width: auto;
  max-width: 96vw;
  height: min(80dvh, 108vw);
}
.full .tools {
  top: 1rem;
  right: 1rem;
}
</style>
