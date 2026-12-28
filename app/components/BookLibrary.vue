<script setup lang="ts">
// Four ways to walk the same books. The accordion is plain HTML; the 3D scene is only built when someone asks for it.
const { t, lang } = useSite()
const { look, still } = useLook()
const texts = computed(() => pageText[lang.value].library)
const view = ref<'fold' | Arrangement>('fold')
const subject = ref<Shelf>()
const picked = ref(Math.floor(books.length / 2))
const flat = ref(false)
const ready = ref(false)
const zoom = ref(1)
const views = computed(() => texts.value.views.filter((one) => !flat.value || one.value === 'fold'))
const book = computed(() => books[picked.value])
const canvas = useTemplateRef('canvas')
const root = useTemplateRef('root')
const { full, enlarge } = useFullScreen(root, {
  '+': () => zoomBy(1.5),
  '=': () => zoomBy(1.5),
  '-': () => zoomBy(1 / 1.5),
})
let scene: Awaited<ReturnType<typeof createLibrary>>
let stops: (() => void)[] = []
let gone = false
let asked = false
function zoomBy(by: number) {
  zoom.value = Math.min(4, Math.max(1, zoom.value * by))
  if (zoom.value < 1.02) zoom.value = 1
  scene?.zoom(zoom.value)
}
/** The wheel alone scrolls the page. In the whole window it zooms. */
function wheel(event: WheelEvent) {
  if (!event.ctrlKey && !event.metaKey && !full.value) return
  event.preventDefault()
  zoomBy(Math.exp(-event.deltaY * (event.ctrlKey ? 0.012 : 0.0025)))
}

const inView = computed(() =>
  books.map((one, i) => ({ one, i })).filter(({ one }) => !subject.value || one.shelf === subject.value),
)
/** The accordion always has a book in front, and starts in the middle. */
const at = computed({
  get: () =>
    Math.max(
      0,
      inView.value.findIndex(({ i }) => i === picked.value),
    ),
  set: (value) => {
    picked.value = inView.value[value]!.i
  },
})
const middle = () => {
  at.value = Math.floor(inView.value.length / 2)
}
function step(by: number) {
  const list = inView.value
  const now = list.findIndex(({ i }) => i === picked.value)
  // The covers stop at both ends: going round would throw all of them across the screen.
  if (view.value === 'fold') {
    at.value = Math.max(0, Math.min(list.length - 1, now + by))
    return
  }
  // With no book in hand, it starts from one end.
  const start = by > 0 ? 0 : list.length - 1
  picked.value = list[now < 0 ? start : (now + by + list.length) % list.length]!.i
}

async function build() {
  if (asked) return
  asked = true
  await document.fonts.ready
  await nextTick()
  if (gone) return
  scene = await createLibrary(canvas.value!, books, lang.value, still, (index) => {
    picked.value = index
  })
  if (gone) {
    scene?.destroy()
    return
  }
  if (!scene) {
    flat.value = true
    view.value = 'fold'
    return
  }
  ready.value = true
  if (view.value !== 'fold') scene.arrange(view.value)
  stops = [
    watch(subject, (value) => scene!.show(value)),
    watch(picked, (value) => scene!.pick(value)),
    watch(look, () => requestAnimationFrame(() => scene!.dress())),
  ]
}
watch(subject, () => {
  if (view.value === 'fold') middle()
  else picked.value = -1
})
watch(view, (value) => {
  if (value === 'fold') {
    middle()
    return
  }
  picked.value = -1
  zoomBy(1 / 9)
  if (scene) scene.arrange(value)
  else build()
})
const FIELDS = 'input, textarea, select, [contenteditable], [role="slider"], [role="menu"], [role="dialog"]'
const ARROWS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }
const hasModifier = (event: KeyboardEvent) => event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
/** The arrows belong to the books on the screen, wherever the focus is, except in a field that needs them. */
function ownsKeys(target: HTMLElement) {
  if (!root.value || target.closest?.(FIELDS)) return false
  const box = root.value.getBoundingClientRect()
  return root.value.contains(target) || (box.top <= innerHeight * 0.6 && box.bottom >= innerHeight * 0.4)
}
function keys(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (event.defaultPrevented || hasModifier(event) || !ownsKeys(target)) return
  const by = ARROWS[event.key]
  if (by) {
    event.preventDefault()
    step(by)
    return
  }
  // Home and End also scroll the page: they are for a person who is already on the covers.
  if ((event.key !== 'Home' && event.key !== 'End') || !target.closest?.('.flow')) return
  event.preventDefault()
  at.value = event.key === 'Home' ? 0 : inView.value.length - 1
}
onMounted(() => addEventListener('keydown', keys))
onBeforeUnmount(() => {
  gone = true
  removeEventListener('keydown', keys)
  stops.forEach((stop) => stop())
  scene?.destroy()
})
</script>

<template>
  <div ref="root" class="books" :class="{ full }">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div v-if="views.length > 1" class="seg max-sm:w-full" role="group" :aria-label="texts.view">
        <button
          v-for="one in views"
          :key="one.value"
          type="button"
          class="part"
          :class="view === one.value && 'key'"
          :aria-pressed="view === one.value"
          @click="view = one.value as typeof view"
        >
          {{ one.label }}
        </button>
      </div>
      <ViewTools
        class="ms-auto"
        :zoom="view === 'fold' ? undefined : zoom"
        :max="4"
        :full="full"
        @zoom="zoomBy"
        @fit="zoomBy(1 / 9)"
        @full="enlarge"
      />
      <div class="flex w-full flex-wrap gap-2" role="group" :aria-label="texts.subjects">
        <UButton
          v-for="shelf in library()"
          :key="shelf.key"
          :label="`${shelf[lang]} ${shelf.books.length}`"
          size="sm"
          color="neutral"
          :variant="subject === shelf.key ? 'solid' : 'outline'"
          :aria-pressed="subject === shelf.key"
          @click="subject = subject === shelf.key ? undefined : shelf.key"
        />
      </div>
    </div>
    <div
      class="room stand r-pane relative h-[74svh] min-h-112 overflow-hidden"
      :class="view === 'fold' && 'near'"
      :style="{ '--own': book && shelves[book.shelf].color }"
      @wheel="view !== 'fold' && wheel($event)"
    >
      <BookAccordion
        v-if="view === 'fold'"
        v-model="at"
        :books="inView.map(({ one }) => one)"
        class="absolute inset-x-0 top-0 bottom-32"
      />
      <canvas
        v-show="view !== 'fold'"
        ref="canvas"
        class="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
        role="img"
        :aria-label="texts.alt(books.length)"
      />
      <UIcon
        v-if="!ready && view !== 'fold'"
        name="i-lucide-loader-circle"
        class="absolute inset-0 m-auto size-8 animate-spin text-toned"
      />
      <p v-if="!book" class="pointer-events-none absolute inset-x-0 top-4 text-center text-sm text-toned">
        {{ texts.hint }}
      </p>
      <div class="absolute inset-x-3 bottom-3 flex items-end gap-2">
        <UButton
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="outline"
          :aria-label="texts.previous"
          @click="step(-1)"
        />
        <div class="min-w-0 flex-1" aria-live="polite">
          <div v-if="book" class="pane pane-thick r-pane mx-auto max-w-xl p-4 text-center">
            <p class="font-semibold text-highlighted">{{ book.title }}</p>
            <p class="text-sm text-muted">{{ book.author }} · {{ shelves[book.shelf][lang] }}</p>
            <p v-if="book.note" class="mt-2 text-toned">{{ book.note[lang] }}</p>
            <ULink
              v-if="bookUrl(book)"
              :to="bookUrl(book)"
              target="_blank"
              class="mt-1 inline-block text-sm font-medium text-primary underline underline-offset-4"
              >Goodreads</ULink
            >
          </div>
        </div>
        <UButton
          icon="i-lucide-arrow-right"
          color="neutral"
          variant="outline"
          :aria-label="texts.next"
          @click="step(1)"
        />
      </div>
    </div>
    <PlayKeys
      v-if="full"
      class="static! mx-auto mt-3 translate-none!"
      :keys="
        view === 'fold'
          ? [['← →', t.closer.keys.book]]
          : [
              ['← →', t.closer.keys.book],
              ['+ −', t.closer.keys.zoom],
            ]
      "
      :touch="texts.hint"
    />
  </div>
</template>

<style scoped>
.stand {
  margin-top: 1.25rem;
}
.part {
  flex: auto;
  padding: 0.45rem 0.95rem;
  border-radius: 99px;
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.part:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
@media (max-width: 639px) {
  .part {
    padding-inline: 0.5rem;
    font-size: 0.8125rem;
  }
}
/* The room takes the ground of the look: a bright reading room by day, a warm one by night. */
.room {
  background:
    radial-gradient(70% 60% at 50% 38%, color-mix(in oklab, var(--person) 20%, transparent), transparent 75%),
    radial-gradient(60% 80% at 85% 80%, color-mix(in oklab, var(--agent) 20%, transparent), transparent 75%),
    var(--ui-bg);
  box-shadow:
    inset 0 0 0 1px var(--ui-border-accented),
    0 2rem 4rem -2rem color-mix(in oklab, var(--shade) 70%, transparent);
}
/* The light of the subject in front, as the player does with a cover. */
.near {
  height: clamp(28rem, 66svh, 36rem);
  background: color-mix(in oklab, var(--own) 20%, var(--ui-bg));
  transition: background-color 0.8s;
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
  padding: 1.25rem;
  border: 0;
  overflow-y: auto;
  color: var(--ui-text);
  background: var(--ui-bg);
}
.full .stand {
  flex: 1 0 auto;
  height: auto;
}
</style>
