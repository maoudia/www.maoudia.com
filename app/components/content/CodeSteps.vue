<script setup lang="ts">
// ::code-steps with several code blocks inside: the same code at different moments. What stays slides to its new place, what is new lights up.
import { cloneVNode, Fragment, type VNode } from 'vue'

const slots = defineSlots<{ default: () => VNode[] }>()
const { t } = useSite()
const { still } = useLook()
/** The code blocks themselves, without the fragments, texts and comments around them. */
const flat = (nodes: VNode[]): VNode[] =>
  nodes.flatMap((node) => {
    if (node.type === Fragment) return flat(node.children as VNode[])
    return typeof node.type === 'symbol' ? [] : [node]
  })
const steps = computed(() =>
  flat(slots.default()).map((node, i) => ({
    name: String(node.props?.filename ?? i + 1),
    node: cloneVNode(node, { plain: true, hideHeader: true }),
  })),
)
const at = ref(0)
const panels = useTemplateRef<HTMLElement[]>('panels')
const tokens = (step: number) =>
  [...panels.value![step]!.querySelectorAll<HTMLElement>('.line > span')].filter((one) => one.textContent!.trim())

function slide(token: HTMLElement, from: DOMRect) {
  const to = token.getBoundingClientRect()
  if (from.x === to.x && from.y === to.y) return
  token.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: 'none' }], {
    duration: 650,
    easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
  })
}
const lightUp = (token: HTMLElement) =>
  token.animate(
    [
      { opacity: 0, background: 'var(--person-soft)' },
      { opacity: 1, background: 'var(--person-soft)', offset: 0.35 },
      { background: 'transparent' },
    ],
    { duration: 2000, delay: 320, fill: 'backwards' },
  )
const words = (list: HTMLElement[]) => list.map((one) => one.textContent!)

function show(next: number) {
  if (next === at.value) return
  const old = tokens(at.value)
  const now = tokens(next)
  at.value = next
  if (still()) return
  matchTokens(words(old), words(now)).forEach((place, i) => {
    if (place < 0) lightUp(now[i]!)
    else slide(now[i]!, old[place]!.getBoundingClientRect())
  })
}
</script>

<template>
  <figure class="steps pane r-pane not-prose my-8 overflow-hidden">
    <div
      class="flex flex-wrap items-center gap-1.5 border-b border-default p-2.5"
      role="group"
      :aria-label="t.steps.title"
    >
      <button
        v-for="(step, i) in steps"
        :key="step.name"
        type="button"
        :aria-pressed="at === i"
        class="step"
        @click="show(i)"
      >
        <span aria-hidden="true">{{ i + 1 }}</span>{{ step.name }}
      </button>
      <UButton
        :label="at < steps.length - 1 ? t.steps.next : t.steps.again"
        :icon="at < steps.length - 1 ? 'i-lucide-arrow-right' : 'i-lucide-rotate-ccw'"
        size="sm"
        color="neutral"
        variant="ghost"
        class="ml-auto"
        @click="show((at + 1) % steps.length)"
      />
    </div>
    <div class="grid">
      <div v-for="(step, i) in steps" :key="step.name" ref="panels" class="panel" :class="at !== i && 'off'">
        <component :is="step.node" />
      </div>
    </div>
  </figure>
</template>

<style scoped>
.panel {
  grid-area: 1 / 1;
  min-width: 0;
}
.off {
  visibility: hidden;
}
.panel :deep(.code > div) {
  margin: 0;
}
.panel :deep(pre) {
  background: none !important;
  box-shadow: none;
  backdrop-filter: none;
  border-radius: 0;
}
.panel :deep(.line) {
  white-space: pre;
}
.panel :deep(.line > span) {
  display: inline-block;
  white-space: pre;
  border-radius: 3px;
}
.step {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.85rem 0.4rem 0.45rem;
  font-size: 0.875rem;
  font-weight: 570;
  color: var(--ui-text-toned);
  border-radius: 99px;
  cursor: pointer;
}
.step span {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  font-size: 0.75rem;
  border-radius: 50%;
  background: var(--ui-bg-elevated);
}
.step[aria-pressed='true'] {
  color: var(--ui-text-highlighted);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
}
.step[aria-pressed='true'] span {
  background: var(--ui-color-secondary-500);
  color: var(--ui-color-neutral-950);
}
.step:focus-visible {
  outline: 2px solid var(--ui-primary);
}
</style>
