<script setup lang="ts">
// The desk in 3D. Each object is also a button in the list, so that nothing depends on the scene.
import type { Desk } from '~/utils/desk'

const { lang } = useSite()
const { look, night, still } = useLook()
const d = computed(() => usesText[lang.value])
const one = ref(gear[0]!), up = ref(false), drawn = ref(true)
const box = useTemplateRef('box'), canvas = useTemplateRef('canvas')
let desk: Desk | undefined, gone = false, waiting = 0
const observers: { disconnect: () => void }[] = []
function choose(id: string) { one.value = gear.find((item) => item.id === id)!; desk?.choose(id) }
function move(value: boolean) { up.value = value; desk?.stand(value) }

onMounted(async () => {
  const { createDesk } = await import('~/utils/desk')
  await document.fonts.ready
  if (gone) return
  desk = createDesk(canvas.value!, still, choose) ?? undefined
  if (!desk) { drawn.value = false; return }
  const size = new ResizeObserver(() => { if (box.value) desk?.size(box.value.clientWidth, box.value.clientHeight) }); size.observe(box.value!)
  const seen = new IntersectionObserver(([entry]) => desk?.run(entry!.isIntersecting)); seen.observe(box.value!)
  observers.push(size, seen); desk.dress(night.value)
})
watch(look, () => { waiting ||= requestAnimationFrame(() => { waiting = 0; desk?.dress(night.value) }) })
onBeforeUnmount(() => { gone = true; cancelAnimationFrame(waiting); observers.forEach((item) => item.disconnect()); desk?.destroy() })
</script>

<template>
  <div class="not-prose pane r-pane mt-6 overflow-hidden">
    <div v-show="drawn" ref="box" class="relative h-88 sm:h-128 print:hidden">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full cursor-grab" role="img" :aria-label="d.scene" />
      <p class="pointer-events-none absolute inset-x-5 top-5 text-sm text-toned sm:inset-x-7">{{ d.hint }}</p>
      <div class="well absolute right-4 bottom-4 flex gap-1 rounded-full p-1 sm:right-6 sm:bottom-6" role="group" aria-label="DlandHome">
        <UButton v-for="value in [false, true]" :key="String(value)" :label="value ? d.stand : d.sit" :icon="value ? 'i-lucide-arrow-up' : 'i-lucide-arrow-down'" size="sm" color="neutral" :variant="up === value ? 'solid' : 'ghost'" :aria-pressed="up === value" @click="move(value)" />
      </div>
    </div>
    <div class="grid gap-6 border-t border-default p-5 sm:p-7 lg:grid-cols-[19rem_1fr] lg:gap-10">
      <div aria-live="polite"><p class="text-sm text-toned">{{ one.role[lang] }}</p><h3 class="display mt-1 text-2xl sm:text-3xl">{{ one.name }}</h3><NuxtLink v-if="one.to" :to="one.to" target="_blank" class="mt-3 inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4">{{ d.open }}<UIcon name="i-lucide-arrow-up-right" class="size-4" /></NuxtLink></div>
      <ul class="flex flex-wrap content-start gap-2" :aria-label="d.things"><li v-for="item in gear" :key="item.id"><UButton :label="item.name" :icon="item.icon" color="neutral" :variant="one === item ? 'solid' : 'outline'" :aria-pressed="one === item" @click="choose(item.id)" /></li></ul>
    </div>
  </div>
</template>

<style scoped>
canvas { touch-action: pan-y; }
</style>
