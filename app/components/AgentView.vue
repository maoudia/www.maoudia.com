<script setup lang="ts">
const { t } = useSite()
const route = useRoute()
const markdown = ref('')
const html = ref(0)
const failed = ref(false)
const shown = ref(0)
const kb = (size: number) => `${(size / 1024).toFixed(1)} kB`

watch(
  () => route.path,
  async (path) => {
    markdown.value = ''
    html.value = 0
    failed.value = false
    shown.value = 0
    try {
      const get = async (url: string) => {
        const response = await fetch(url)
        if (!response.ok) throw new Error(url)
        return response.text()
      }
      const [md, page] = await Promise.all([get(rawOf(path)), get(path)])
      if (path !== route.path) return
      markdown.value = md
      html.value = new Blob([page]).size
      // The text streams in, the way a model reads it.
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        shown.value = md.length
        return
      }
      const step = () => {
        shown.value += Math.max(24, md.length / 70)
        if (shown.value < md.length && markdown.value === md) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    } catch {
      failed.value = true
    }
  },
  { immediate: true },
)

const size = computed(() => new Blob([markdown.value]).size)
/** Text, with every other part being an address to turn into a link. */
const parts = computed(() => markdown.value.slice(0, shown.value).split(/(https?:\/\/[^\s)`"<]+|(?<=\]\()\/[^\s)]+)/))
const local = (url: string) => (url.startsWith(site.url) ? url.slice(site.url.length) || '/' : url)

const tool = ref(agentTools[0]!)
const input = ref(tool.value.sample)
const output = ref('')
const running = ref(false)
watch(tool, (value) => {
  input.value = value.sample
  output.value = ''
})
async function run() {
  running.value = true
  const key = Object.keys(tool.value.properties)[0]
  try {
    const result = await tool.value.run(key ? { [key]: input.value } : {})
    output.value = typeof result === 'string' ? result : JSON.stringify(result, null, 2)
  } catch (error) {
    output.value = String(error)
  }
  running.value = false
}
</script>

<template>
  <UContainer class="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-14">
    <section class="min-w-0">
      <h1 class="display font-agent text-4xl sm:text-5xl">{{ t.agentTitle }}</h1>
      <p class="mt-2 text-muted">{{ t.agentText }}</p>
      <dl v-if="markdown" class="mt-6 space-y-2 font-mono text-sm">
        <div
          v-for="[label, value, color] in [
            [t.agentHtml, html, 'bg-(--person)'],
            [t.agentMd, size, 'bg-(--agent)'],
          ] as const"
          :key="label"
          class="grid grid-cols-[5.5rem_1fr_5rem] items-center gap-3"
        >
          <dt class="text-muted">{{ label }}</dt>
          <dd class="col-start-3 row-start-1 text-right tabular-nums">{{ kb(value) }}</dd>
          <div class="col-start-2 row-start-1 h-2 rounded-full bg-elevated" aria-hidden="true">
            <div
              class="bar h-full rounded-full"
              :class="color"
              :style="{ width: `${Math.max(1, (100 * value) / Math.max(html, size))}%` }"
            />
          </div>
        </div>
        <p class="text-muted">{{ Math.round(size / 4 / 100) / 10 }}k {{ t.agentTokens }}</p>
      </dl>
      <p v-if="failed" class="mt-6">
        {{ t.failed }} <NuxtLink to="/llms.txt" external class="text-primary underline">llms.txt</NuxtLink>
      </p>
      <pre
        v-else
        class="mt-8 min-h-96 whitespace-pre-wrap pane sheet r-pane p-5 font-mono text-[13px]/6 wrap-anywhere sm:p-7"
        tabindex="0"
      ><span class="text-dimmed">GET {{ rawOf(route.path) }}</span>

<template v-for="(part, i) in parts" :key="i"><ULink v-if="i % 2" :to="local(part)" :external="/\.(md|txt|json)$/.test(part)" class="text-primary underline underline-offset-4">{{ part }}</ULink><CodeText v-else :code="part" language="markdown" /></template><span v-if="shown < markdown.length" class="ml-0.5 inline-block h-4 w-2 bg-(--agent) align-middle" /></pre>
    </section>
    <aside class="lg:sticky lg:top-24 lg:self-start">
      <h2 class="text-lg font-semibold text-highlighted">{{ t.toolsTitle }}</h2>
      <p class="mt-1 text-sm text-muted">{{ t.toolsText }}</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <UButton
          v-for="item in agentTools"
          :key="item.name"
          :label="item.name"
          size="sm"
          :variant="item === tool ? 'soft' : 'outline'"
          :color="item === tool ? 'primary' : 'neutral'"
          class="font-mono"
          :aria-pressed="item === tool"
          @click="tool = item"
        />
      </div>
      <p class="mt-4 text-sm">{{ tool.description }}</p>
      <form class="mt-4 flex gap-2" @submit.prevent="run">
        <UInput
          v-if="Object.keys(tool.properties).length"
          v-model="input"
          :aria-label="Object.keys(tool.properties)[0]"
          class="min-w-0 flex-1"
          :ui="{ base: 'font-mono' }"
        />
        <UButton type="submit" :label="t.run" icon="i-lucide-play" :loading="running" />
      </form>
      <pre
        v-if="output"
        class="mt-4 max-h-80 overflow-auto whitespace-pre-wrap well rounded-(--r-in) p-4 font-mono text-xs/5 wrap-anywhere"
        tabindex="0"
        :aria-label="t.result"
      ><CodeText :code="output" :language="/^\s*[{[]/.test(output) ? 'json' : 'markdown'" /></pre>
    </aside>
  </UContainer>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .bar {
    animation: grow 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) 0.3s both;
    transform-origin: left;
  }
  @keyframes grow {
    from {
      transform: scaleX(0);
    }
  }
}
</style>
