<script setup lang="ts">
// The desk in 3D. Each object is also a button in the list, so that nothing depends on the scene.
import type { Desk } from '~/scenes/desk'

const { lang, t } = useSite()
const { look, night, still } = useLook()
const texts = computed(() => usesText[lang.value])
const one = ref(gear[0]!)
const up = ref(false)
const drawn = ref(true)
const root = useTemplateRef('root')
const { full, enlarge } = useFullScreen(root, {
  ArrowLeft: () => desk?.turn(-0.3),
  ArrowRight: () => desk?.turn(0.3),
  ArrowUp: () => move(true),
  ArrowDown: () => move(false),
})
const box = useTemplateRef('box')
const canvas = useTemplateRef('canvas')
let desk: Desk | undefined
let gone = false
let waiting = 0
const observers: { disconnect: () => void }[] = []
function choose(id: string) {
  one.value = gear.find((item) => item.id === id)!
  desk?.choose(id)
}
function move(value: boolean) {
  up.value = value
  desk?.stand(value)
}

onMounted(async () => {
  const { createDesk } = await import('~/scenes/desk')
  await document.fonts.ready
  if (gone) return
  desk = createDesk(canvas.value!, still, choose) ?? undefined
  if (!desk) {
    drawn.value = false
    return
  }
  const size = new ResizeObserver(() => {
    if (box.value) desk?.size(box.value.clientWidth, box.value.clientHeight)
  })
  size.observe(box.value!)
  const seen = new IntersectionObserver(([entry]) => desk?.run(entry!.isIntersecting))
  seen.observe(box.value!)
  observers.push(size, seen)
  desk.dress(night.value)
})
watch(look, () => {
  waiting ||= requestAnimationFrame(() => {
    waiting = 0
    desk?.dress(night.value)
  })
})
onBeforeUnmount(() => {
  gone = true
  cancelAnimationFrame(waiting)
  observers.forEach((item) => item.disconnect())
  desk?.destroy()
})
</script>

<template>
  <div ref="root" class="not-prose pane r-pane mt-6 overflow-hidden" :class="{ full }">
    <div v-show="drawn" ref="box" class="box relative h-88 sm:h-128 print:hidden">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full cursor-grab" role="img" :aria-label="texts.scene" />
      <p class="pointer-events-none absolute inset-x-5 top-5 pr-14 text-sm text-toned sm:inset-x-7">{{ texts.hint }}</p>
      <ViewTools class="absolute! top-4 right-4 sm:right-6" :full="full" @full="enlarge" />
      <PlayKeys
        v-if="full"
        class="max-sm:hidden lg:left-6! lg:translate-none! max-lg:bottom-20!"
        :keys="[
          ['← →', t.closer.keys.turn],
          ['↑ ↓', `${texts.stand}, ${texts.sit.toLowerCase()}`],
        ]"
        :touch="texts.hint"
      />
      <div class="seg absolute right-4 bottom-4 sm:right-6 sm:bottom-6" role="group" aria-label="DlandHome">
        <UButton
          v-for="value in [false, true]"
          :key="String(value)"
          :label="value ? texts.stand : texts.sit"
          :icon="value ? 'i-lucide-arrow-up' : 'i-lucide-arrow-down'"
          size="sm"
          color="neutral"
          :variant="up === value ? 'solid' : 'ghost'"
          :aria-pressed="up === value"
          @click="move(value)"
        />
      </div>
    </div>
    <div class="grid gap-6 border-t border-default p-5 sm:p-7 lg:grid-cols-[19rem_1fr] lg:gap-10">
      <div aria-live="polite">
        <p class="text-sm text-toned">{{ one.role[lang] }}</p>
        <h3 class="display mt-1 text-2xl sm:text-3xl">{{ one.name }}</h3>
        <NuxtLink
          v-if="one.to"
          :to="one.to"
          target="_blank"
          class="mt-3 inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
          >{{ texts.open }}<UIcon name="i-lucide-arrow-up-right" class="size-4"
        /></NuxtLink>
      </div>
      <ul class="flex flex-wrap content-start gap-2" :aria-label="texts.things">
        <li v-for="item in gear" :key="item.id">
          <UButton
            :label="item.name"
            :icon="item.icon"
            color="neutral"
            :variant="one === item ? 'solid' : 'outline'"
            :aria-pressed="one === item"
            @click="choose(item.id)"
          />
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
canvas {
  touch-action: pan-y;
}
.full {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  overflow-y: auto;
  color: var(--ui-text);
  background: var(--ui-bg) !important;
}
.full .box {
  flex: 1 0 20rem;
  height: auto;
}
</style>
