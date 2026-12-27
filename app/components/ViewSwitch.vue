<script setup lang="ts">
const props = defineProps<{ /** Only the icons. */ short?: boolean }>()
const { t } = useSite()
const agent = useState('agent', () => false)

async function show(value: boolean, event: MouseEvent) {
  if (agent.value === value) return
  const change = async () => {
    agent.value = value
    window.scrollTo(0, 0)
    await nextTick()
  }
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
    <button
      v-for="value in [false, true]"
      :key="String(value)"
      type="button"
      :aria-pressed="agent === value"
      :data-hint="value ? t.asAgent : t.asHuman"
      @click="show(value, $event)"
    >
      <i class="disc" :class="value && 'agent'"><UIcon :name="value ? 'i-lucide-bot' : 'i-lucide-user-round'" /></i>
      <span :class="props.short ? 'sr-only' : 'max-sm:sr-only'">{{ value ? t.agent : t.human }}</span>
    </button>
  </div>
</template>

<style scoped>
/* Two discs, the size of the flags beside them: orange for the person, blue for the agent. The one that is not chosen steps back. */
.disc {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  font-size: 0.95rem;
  color: #fff;
  background: linear-gradient(170deg, #f97316, #c2410c);
  box-shadow: inset 0 1px 0 #ffffff70;
  transition:
    scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1),
    filter 0.3s;
}
.disc.agent {
  background: linear-gradient(170deg, #3b82f6, #1d4ed8);
}
[aria-pressed='false'] .disc {
  scale: 0.86;
  filter: saturate(0.75);
}
button:hover .disc {
  scale: 1.08;
  filter: none;
}
[data-material='matte'] .disc {
  box-shadow: none;
  background: #c2410c;
}
[data-material='matte'] .disc.agent {
  background: #1d4ed8;
}
</style>
