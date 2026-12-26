<script setup lang="ts">
const props = defineProps<{ /** Only the icons. */ short?: boolean }>()
const { t } = useSite()
const agent = useState('agent', () => false)

async function show(value: boolean, event: MouseEvent) {
  if (agent.value === value) return
  const change = async () => { agent.value = value; window.scrollTo(0, 0); await nextTick() }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const root = document.documentElement
  root.style.setProperty('--x', `${box.x + box.width / 2}px`)
  root.style.setProperty('--y', `${box.y + box.height / 2}px`)
  root.classList.add('switching')
  await document.startViewTransition(change).finished
  root.classList.remove('switching')
}
</script>

<template>
  <div role="group" :aria-label="t.viewAs" class="seg toggle" :class="agent && 'second'">
    <button v-for="value in [false, true]" :key="String(value)" type="button" :aria-pressed="agent === value" :title="props.short ? (value ? t.agent : t.human) : undefined" @click="show(value, $event)">
      <AgentFace v-if="value" class="w-6!" /><UIcon v-else name="i-lucide-user-round" class="size-4 text-(--person)" />
      <span :class="props.short ? 'sr-only' : 'max-sm:sr-only'">{{ value ? t.agent : t.human }}</span>
    </button>
  </div>
</template>
