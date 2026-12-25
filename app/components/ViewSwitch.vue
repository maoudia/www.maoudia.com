<script setup lang="ts">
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
  <div role="group" :aria-label="t.viewAs" class="relative grid grid-cols-2 rounded-full bg-elevated p-0.5 text-sm font-medium">
    <span aria-hidden="true" class="absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-default shadow-sm ring ring-default transition-transform duration-300" :class="agent && 'translate-x-full'" />
    <button v-for="value in [false, true]" :key="String(value)" type="button" :aria-pressed="agent === value"
      class="relative flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      :class="agent === value ? 'text-highlighted' : 'text-toned hover:text-highlighted'" @click="show(value, $event)">
      <UIcon :name="value ? 'i-lucide-bot' : 'i-lucide-user-round'" class="size-4" :class="value ? 'text-(--agent)' : 'text-(--person)'" />
      <span class="max-sm:sr-only">{{ value ? t.agent : t.human }}</span>
    </button>
  </div>
</template>
