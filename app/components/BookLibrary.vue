<script setup lang="ts">
// Three ways to walk the same books. One of them may stay later: remove the other two from `views`.
const { lang, t } = useSite()
const { look, still } = useLook()
const d = computed(() => t.value.library)
const views = computed(() => d.value.views)
const view = ref<Arrangement>('shelf'), subject = ref<Shelf>(), picked = ref(-1), flat = ref(false)
const book = computed(() => books[picked.value])
const canvas = useTemplateRef('canvas')
let scene: ReturnType<typeof createLibrary>, stops: (() => void)[] = []

const inView = () => books.map((one, i) => ({ one, i })).filter(({ one }) => !subject.value || one.shelf === subject.value)
function step(by: number) {
  const list = inView(), now = list.findIndex(({ i }) => i === picked.value)
  picked.value = list[now < 0 ? (by > 0 ? 0 : list.length - 1) : (now + by + list.length) % list.length]!.i
}

onMounted(async () => {
  await document.fonts.ready
  scene = createLibrary(canvas.value!, books, lang.value, still, (index) => { picked.value = index })
  if (!scene) { flat.value = true; return }
  stops = [
    watch(view, (value) => { picked.value = -1; scene!.arrange(value) }),
    watch(subject, (value) => { picked.value = -1; scene!.show(value) }),
    watch(picked, (value) => scene!.pick(value)),
    watch(look, () => requestAnimationFrame(() => scene!.dress())),
  ]
})
onBeforeUnmount(() => { stops.forEach((stop) => stop()); scene?.destroy() })
</script>

<template>
  <div v-if="!flat">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <UTabs v-model="view" :items="views" :content="false" color="neutral" class="max-sm:w-full" :ui="{ trigger: 'data-[state=inactive]:text-toned' }" />
      <div class="flex flex-wrap gap-2" role="group" :aria-label="d.subjects">
        <UButton v-for="shelf in library()" :key="shelf.key" :label="`${shelf[lang]} ${shelf.books.length}`" size="sm" color="neutral" :variant="subject === shelf.key ? 'solid' : 'outline'" :aria-pressed="subject === shelf.key" @click="subject = subject === shelf.key ? undefined : shelf.key" />
      </div>
    </div>
    <div class="pane r-pane relative mt-5 h-[68svh] min-h-96 overflow-hidden">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" role="img" :aria-label="d.alt(books.length)" />
      <p v-if="!book" class="pointer-events-none absolute inset-x-0 top-3 text-center text-sm text-muted">{{ d.hint }}</p>
      <div class="absolute inset-x-3 bottom-3 flex items-end gap-2">
        <UButton icon="i-lucide-arrow-left" color="neutral" variant="outline" :aria-label="d.previous" @click="step(-1)" />
        <div class="min-w-0 flex-1" aria-live="polite">
          <div v-if="book" class="pane pane-thick r-pane mx-auto max-w-xl p-4 text-center">
            <p class="font-semibold text-highlighted">{{ book.title }}</p>
            <p class="text-sm text-muted">{{ book.author }} · {{ shelves[book.shelf][lang] }}</p>
            <p v-if="book.note" class="mt-2 text-toned">{{ book.note[lang] }}</p>
            <ULink v-if="bookUrl(book)" :to="bookUrl(book)" target="_blank" class="mt-1 inline-block text-sm font-medium text-primary underline underline-offset-4">Goodreads</ULink>
          </div>
        </div>
        <UButton icon="i-lucide-arrow-right" color="neutral" variant="outline" :aria-label="d.next" @click="step(1)" />
      </div>
    </div>
  </div>
</template>
