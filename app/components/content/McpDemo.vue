<script setup lang="ts">
// The same request through two MCP servers: one that copies an API, one designed for the task. The visitor holds the approval.
const { t, lang } = useSite()
const texts = computed(() => pageText[lang.value].mcp)
const mode = ref<'task' | 'api'>('task')
const side = computed(() => texts.value[mode.value])
const tabs = computed(() => [
  { label: texts.value.task.tab, value: 'task' },
  { label: texts.value.api.tab, value: 'api' },
])

// The server renders every call, so the example can be read without JavaScript or motion.
const shown = ref(9)
const answer = ref<'yes' | 'no'>()
const root = useTemplateRef('root')
let timer: ReturnType<typeof setTimeout> | undefined
let watcher: IntersectionObserver | undefined
function play() {
  clearTimeout(timer)
  answer.value = undefined
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = 9
    return
  }
  shown.value = 0
  const next = () => {
    if (++shown.value < side.value.calls.length) timer = setTimeout(next, 1000)
  }
  timer = setTimeout(next, 500)
}
watch(mode, play)
onMounted(() => {
  watcher = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        watcher?.disconnect()
        play()
      }
    },
    { threshold: 0.3 },
  )
  watcher.observe(root.value!)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  watcher?.disconnect()
})
const ended = computed(() => shown.value >= side.value.calls.length)
</script>

<template>
  <div ref="root" class="not-prose pane r-pane overflow-hidden">
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-default p-4 sm:px-6">
      <p class="flex items-center gap-3 font-medium text-highlighted">
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-(--person-soft)"
          ><UIcon name="i-lucide-user" class="size-4 text-secondary" /></span
        >{{ texts.request }}
      </p>
      <UTabs
        v-model="mode"
        :items="tabs"
        :content="false"
        size="sm"
        color="neutral"
        :ui="{ trigger: 'data-[state=inactive]:text-toned' }"
      />
    </div>

    <div class="grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div class="border-b border-default p-4 sm:p-6 lg:border-r lg:border-b-0">
        <p class="text-sm font-medium text-highlighted">{{ texts.tools }}</p>
        <ul class="mt-3 flex flex-wrap gap-2 lg:flex-col lg:items-start">
          <li
            v-for="tool in side.tools"
            :key="tool"
            class="rounded-full bg-default px-3 py-1 font-mono text-xs ring ring-default"
            :class="
              side.calls.slice(0, shown).some((call) => call.tool === tool)
                ? 'text-highlighted ring-(--agent)'
                : 'text-muted'
            "
          >
            {{ tool }}
          </li>
        </ul>
      </div>

      <ol class="space-y-3 p-4 sm:p-6 lg:min-h-[22rem]" aria-live="polite">
        <li v-for="(call, i) in side.calls.slice(0, shown)" :key="`${mode}${i}`" class="call flex gap-3">
          <span
            class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-(--agent-soft) font-mono text-xs text-primary"
            >{{ i + 1 }}</span
          >
          <div class="min-w-0 flex-1">
            <p class="font-mono text-[13px] break-words text-highlighted">
              {{ call.tool }}<span class="text-muted">({{ call.input }})</span>
            </p>
            <p class="mt-1 text-sm" :class="call.bad ? 'text-error' : 'text-toned'">{{ call.result }}</p>
            <div
              v-if="call.ask"
              class="mt-3 rounded-(--r-in) border-2 p-4 transition-colors"
              :class="answer ? 'border-default' : 'border-(--person)'"
            >
              <p class="font-medium text-highlighted">{{ call.ask }}</p>
              <div v-if="!answer" class="mt-3 flex flex-wrap gap-2">
                <UButton :label="texts.approve" icon="i-lucide-check" color="neutral" @click="answer = 'yes'" />
                <UButton :label="texts.decline" color="neutral" variant="outline" @click="answer = 'no'" />
              </div>
              <p v-else class="mt-2 text-sm" :class="answer === 'yes' ? 'text-success' : 'text-toned'">
                {{ answer === 'yes' ? texts.yes : texts.no }}
              </p>
            </div>
          </div>
        </li>
        <li
          v-if="ended && (mode === 'api' || answer)"
          class="call flex flex-wrap items-center justify-between gap-3 border-t border-default pt-4"
        >
          <p class="max-w-prose text-sm font-medium text-highlighted">{{ side.sum }}</p>
          <UButton
            :label="t.demo.replay"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="ghost"
            size="sm"
            @click="play"
          />
        </li>
      </ol>
    </div>
    <p class="border-t border-default px-4 py-3 text-sm text-muted sm:px-6">{{ texts.note }}</p>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .call {
    animation: arrive 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }
  @keyframes arrive {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
}
</style>
