<script setup lang="ts">
// ::code-steps with several code blocks inside: the same code at different moments. What stays slides to its new place, what is new lights up.
import { cloneVNode, Fragment, type VNode } from 'vue'

const slots = defineSlots<{ default: () => VNode[] }>()
const { t } = useSite()
const { still } = useLook()
const flat = (nodes: VNode[]): VNode[] => nodes.flatMap((node) => node.type === Fragment ? flat(node.children as VNode[]) : typeof node.type === 'symbol' ? [] : [node])
const steps = computed(() => flat(slots.default()).map((node, i) => ({ name: String(node.props?.filename ?? i + 1), node: cloneVNode(node, { plain: true, hideHeader: true }) })))
const at = ref(0)
const panels = useTemplateRef<HTMLElement[]>('panels')
const tokens = (step: number) => [...panels.value![step]!.querySelectorAll<HTMLElement>('.line > span')].filter((one) => one.textContent!.trim())

function show(next: number) {
  if (next === at.value) return
  const old = tokens(at.value), now = tokens(next)
  at.value = next
  if (still()) return
  // The longest list of tokens that both versions share, in order.
  const same = Array.from({ length: old.length + 1 }, () => new Uint16Array(now.length + 1))
  for (let i = old.length - 1; i >= 0; i--) for (let j = now.length - 1; j >= 0; j--) same[i]![j] = old[i]!.textContent === now[j]!.textContent ? same[i + 1]![j + 1]! + 1 : Math.max(same[i + 1]![j]!, same[i]![j + 1]!)
  let i = 0, j = 0
  while (j < now.length) {
    if (i < old.length && old[i]!.textContent === now[j]!.textContent) {
      const a = old[i++]!.getBoundingClientRect(), one = now[j++]!, b = one.getBoundingClientRect()
      if (a.x !== b.x || a.y !== b.y) one.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(0.3, 0, 0.1, 1)' })
    } else if (i < old.length && same[i + 1]![j]! >= same[i]![j + 1]!) i++
    else now[j++]!.animate([{ opacity: 0, background: 'var(--person-soft)' }, { opacity: 1, background: 'var(--person-soft)', offset: 0.35 }, { background: 'transparent' }], { duration: 2000, delay: 320, fill: 'backwards' })
  }
}
</script>

<template>
  <figure class="steps pane r-pane not-prose my-8 overflow-hidden">
    <div class="flex flex-wrap items-center gap-1.5 border-b border-default p-2.5" role="group" :aria-label="t.steps.title">
      <button v-for="(step, i) in steps" :key="step.name" type="button" :aria-pressed="at === i" class="step" @click="show(i)"><span aria-hidden="true">{{ i + 1 }}</span>{{ step.name }}</button>
      <UButton :label="at < steps.length - 1 ? t.steps.next : t.steps.again" :icon="at < steps.length - 1 ? 'i-lucide-arrow-right' : 'i-lucide-rotate-ccw'" size="sm" color="neutral" variant="ghost" class="ml-auto" @click="show((at + 1) % steps.length)" />
    </div>
    <div class="grid">
      <div v-for="(step, i) in steps" :key="step.name" ref="panels" class="panel" :class="at !== i && 'off'"><component :is="step.node" /></div>
    </div>
  </figure>
</template>

<style scoped>
.panel { grid-area: 1 / 1; min-width: 0; }
.off { visibility: hidden; }
.panel :deep(.code > div) { margin: 0; }
.panel :deep(pre) { background: none !important; box-shadow: none; backdrop-filter: none; border-radius: 0; }
.panel :deep(.line) { white-space: pre; }
.panel :deep(.line > span) { display: inline-block; white-space: pre; border-radius: 3px; }
.step { display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.85rem 0.4rem 0.45rem; font-size: 0.875rem; font-weight: 570; color: var(--ui-text-toned); border-radius: calc(var(--round) * 1.1rem); cursor: pointer; }
.step span { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; font-size: 0.75rem; border-radius: 50%; background: var(--ui-bg-elevated); }
.step[aria-pressed="true"] { color: var(--ui-text-highlighted); background: var(--ui-bg); box-shadow: inset 0 0 0 1px var(--ui-border); }
.step[aria-pressed="true"] span { background: var(--ui-color-secondary-500); color: var(--ui-color-neutral-950); }
.step:focus-visible { outline: 2px solid var(--ui-primary); }
</style>
