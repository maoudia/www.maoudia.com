<script setup lang="ts">
// An agent visits the site in front of the person: its own cursor, the real tools, and a question at the end.
const { t, lang, to } = useSite()
const words = computed(() => t.value.tour)
const open = useState('tour', () => false)
interface Found {
  url: string
  title: string
  lang: string
}
const log = ref<{ tool: string; input: string; result: string }[]>([])
const asking = ref(false)
const cursor = ref({ x: 0, y: 0 })
const frame = ref<{ x: number; y: number; width: number; height: number }>()
let target: Element | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let alive = true

const wait = (ms: number) =>
  new Promise<void>((resolve, reject) => {
    timer = setTimeout(() => (alive ? resolve() : reject(new Error('stopped'))), ms)
  })
function place() {
  if (!target?.isConnected) {
    frame.value = undefined
    return
  }
  const { x, y, width, height } = target.getBoundingClientRect()
  frame.value = { x: x - 10, y: y - 8, width: width + 20, height: height + 16 }
  cursor.value = { x: Math.min(x + width * 0.7, innerWidth - 90), y: Math.min(y + height * 0.7, innerHeight - 60) }
}
async function point(selector: string) {
  target = document.querySelector(selector)
  target?.scrollIntoView({
    block: 'center',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
  await wait(700)
  place()
  await wait(1500)
}
async function call<T>(name: string, input: Record<string, string>, sum: (result: T) => string): Promise<T> {
  log.value.push({ tool: name, input: Object.values(input)[0] ?? '', result: '…' })
  const result = (await agentTools.find((tool) => tool.name === name)!.run(input)) as T
  log.value.at(-1)!.result = sum(result)
  await wait(900)
  return result
}
const openPage = (path: string) => call<{ opened: string }>('open_page', { url: to(path) }, ({ opened }) => opened)
async function visit() {
  try {
    cursor.value = { x: innerWidth / 2, y: innerHeight / 2 }
    await wait(900)
    const found = await call<Found[]>(
      'search_site',
      { query: words.value.query },
      (pages) =>
        `${pages.length} ${words.value.pages}: ${pages
          .filter((page) => page.lang === lang.value)
          .map((page) => page.title)
          .slice(0, 2)
          .join(', ')}`,
    )
    if (!found.length) throw new Error('nothing found')
    await openPage('agents/')
    await point('main h1')
    await point('main .article h2')
    await point('main .article ul')
    await openPage('work-with-me/')
    await point('main .article h2')
    await point('main .article ul')
    target = null
    place()
    log.value.push({ tool: 'get_contact', input: '', result: words.value.waiting })
    asking.value = true
  } catch (error) {
    if (alive) {
      log.value.push({ tool: 'error', input: '', result: String(error) })
    }
  }
}
const close = () => {
  open.value = false
}
const keys = (event: KeyboardEvent) => {
  if (event.key === 'Escape') close()
}
onMounted(() => {
  addEventListener('scroll', place, { passive: true })
  addEventListener('resize', place)
  addEventListener('keydown', keys)
  visit()
})
onBeforeUnmount(() => {
  alive = false
  clearTimeout(timer)
  removeEventListener('scroll', place)
  removeEventListener('resize', place)
  removeEventListener('keydown', keys)
})
</script>

<template>
  <div class="tour">
    <div
      v-if="frame"
      class="spot pointer-events-none fixed top-0 left-0 z-40 rounded-(--r-in) border-2 border-(--agent)"
      :style="{
        transform: `translate(${frame.x}px, ${frame.y}px)`,
        width: `${frame.width}px`,
        height: `${frame.height}px`,
      }"
      aria-hidden="true"
    />
    <div
      v-if="!asking"
      class="cursor pointer-events-none fixed top-0 left-0 z-50"
      :style="{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }"
      aria-hidden="true"
    >
      <svg width="26" height="26" viewBox="0 0 26 26">
        <path d="M4 3l17 8-7 2.5L11 21z" fill="var(--agent)" stroke="white" stroke-width="2" stroke-linejoin="round" />
      </svg>
      <span class="ml-5 rounded-full bg-(--ui-color-primary-600) px-2.5 py-1 text-xs font-medium text-white"
        >Agent</span
      >
    </div>
    <section
      class="fixed inset-x-3 bottom-3 z-50 pane pane-thick r-pane font-agent sm:left-auto sm:w-104"
      :aria-label="words.title"
    >
      <div class="flex items-start justify-between gap-3 border-b border-default px-4 py-3">
        <div>
          <p class="font-medium text-highlighted">{{ words.request }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ words.note }}</p>
        </div>
        <UButton :aria-label="words.stop" icon="i-lucide-x" color="neutral" variant="ghost" size="sm" @click="close" />
      </div>
      <ol class="max-h-44 space-y-2 overflow-y-auto px-4 py-3 sm:max-h-64" aria-live="polite">
        <li v-for="(line, i) in log" :key="i" class="line text-sm">
          <span class="font-mono text-xs text-primary"
            >{{ line.tool }}<span class="text-muted">({{ line.input }})</span></span
          >
          <span class="block text-toned">{{ line.result }}</span>
        </li>
      </ol>
      <div v-if="asking" class="m-3 mt-0 rounded-(--r-in) border-2 border-(--person) p-3">
        <p class="font-medium text-highlighted">{{ words.ask }}</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <UButton :to="to('hello/')" :label="words.yes" color="neutral" @click="close" />
          <UButton :label="words.no" color="neutral" variant="outline" @click="close" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* The transition name makes a layer of its own: lift it above the header and the table of contents. */
.tour {
  position: relative;
  z-index: 60;
  view-transition-name: tour;
}
@media (prefers-reduced-motion: no-preference) {
  .cursor {
    transition: transform 0.9s cubic-bezier(0.3, 0, 0.1, 1);
  }
  .spot {
    transition:
      transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1),
      width 0.6s,
      height 0.6s;
  }
  .line {
    animation: arrive 0.4s both;
  }
  @keyframes arrive {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
}
</style>
