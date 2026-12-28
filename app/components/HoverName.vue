<script setup lang="ts">
// One label for the whole site: what shows only a picture says its name under the mouse, and with the keyboard. A screen reader already has the same name.
import { hints } from '~/assistant/hints'
const { lang } = useSite()
const root = useTemplateRef('root')
const name = ref('')
const place = ref<Record<string, string>>({})
let timer = 0
let on: Element | undefined
/** Words that can be seen. The ones kept for screen readers are one pixel wide. */
function speaks(el: Element) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (walk.nextNode()) {
    if (!walk.currentNode.textContent!.trim()) continue
    range.selectNodeContents(walk.currentNode)
    const box = range.getBoundingClientRect()
    const own = walk.currentNode.parentElement!.getBoundingClientRect()
    if (box.width > 4 && own.width > 4) return true
  }
  return false
}
function hide() {
  clearTimeout(timer)
  on = undefined
  if (name.value) {
    name.value = ''
    root.value?.hidePopover()
  }
}
/** `data-hint` says more than the name: a sentence, or its key. The links of the menus are explained by the page they open. */
function hintOf(el: Element) {
  const link = el.matches('header a, .bar a, .groups a') ? el.getAttribute('href') : undefined
  const hint = (el as HTMLElement).dataset.hint ?? link?.replace(/^\/(fr\/)?/, '/')
  if (!hint) return
  return hints[lang.value][hint] ?? (hint.startsWith('/') ? undefined : hint)
}
/** Nothing when the element already shows its words. */
function labelOf(el: Element) {
  const more = hintOf(el)
  if (more) return more.trim()
  return speaks(el) ? '' : (el.getAttribute('aria-label') ?? el.textContent ?? '').trim()
}
async function show(el: Element) {
  if (!el.isConnected) return
  const text = labelOf(el)
  if (!text) return
  name.value = text
  await nextTick()
  // Shown again each time: the last one shown is above a scene that takes the whole window.
  root.value!.hidePopover()
  root.value!.showPopover()
  const box = el.getBoundingClientRect()
  const own = root.value!.getBoundingClientRect()
  const below = Math.min(box.bottom, innerHeight) + 8
  const x = Math.min(innerWidth - own.width - 8, Math.max(8, box.x + box.width / 2 - own.width / 2))
  place.value = {
    left: `${x}px`,
    top: `${below + own.height + 8 > innerHeight ? Math.max(8, box.top - own.height - 8) : below}px`,
  }
}
const target = (event: Event) =>
  (event.target as Element | null)?.closest?.(
    'a, button, [role="button"], [role="tab"], [role="slider"], label:has(input[type="color"]), [data-hint]',
  ) ?? undefined
function over(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  const el = target(event)
  if (el === on) return
  hide()
  if (!el) return
  on = el
  timer = window.setTimeout(() => show(el), 350)
}
/** A finger does not hover: a long press shows the label, and does not press the button. */
let held = false
let from = { x: 0, y: 0 }
function press(event: PointerEvent) {
  hide()
  held = false
  if (event.pointerType !== 'touch') return
  const el = target(event)
  if (!el) return
  from = event
  timer = window.setTimeout(async () => {
    await show(el)
    held = !!name.value
  }, 500)
}
function slide(event: PointerEvent) {
  if (event.pointerType === 'touch' && !held && Math.hypot(event.x - from.x, event.y - from.y) > 8) clearTimeout(timer)
}
function lift(event: PointerEvent) {
  if (event.pointerType !== 'touch') return
  clearTimeout(timer)
  if (held) timer = window.setTimeout(hide, 2500)
}
function click(event: MouseEvent) {
  if (held) {
    event.preventDefault()
    event.stopPropagation()
  }
  held = false
}
const menu = (event: Event) => {
  if (held) event.preventDefault()
}
function focus(event: FocusEvent) {
  const el = target(event)
  hide()
  if (el?.matches(':focus-visible')) {
    on = el
    show(el)
  }
}
const key = (event: KeyboardEvent) => {
  if (event.key === 'Escape') hide()
}
onMounted(() => {
  addEventListener('pointerover', over)
  addEventListener('focusin', focus)
  addEventListener('focusout', hide)
  addEventListener('pointerdown', press, true)
  addEventListener('pointermove', slide)
  addEventListener('pointerup', lift)
  addEventListener('pointercancel', lift)
  addEventListener('click', click, true)
  addEventListener('contextmenu', menu)
  addEventListener('scroll', hide, true)
  addEventListener('keydown', key)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  removeEventListener('pointerover', over)
  removeEventListener('focusin', focus)
  removeEventListener('focusout', hide)
  removeEventListener('pointerdown', press, true)
  removeEventListener('pointermove', slide)
  removeEventListener('pointerup', lift)
  removeEventListener('pointercancel', lift)
  removeEventListener('click', click, true)
  removeEventListener('contextmenu', menu)
  removeEventListener('scroll', hide, true)
  removeEventListener('keydown', key)
})
</script>

<template>
  <div ref="root" popover="manual" class="hint no-print" :style="place" aria-hidden="true">{{ name }}</div>
</template>

<style scoped>
.hint {
  position: fixed;
  inset: auto;
  margin: 0;
  border: 0;
  width: max-content;
  max-width: min(20rem, calc(100vw - 1rem));
  padding: 0.4rem 0.75rem;
  border-radius: 0.7rem;
  font-size: 0.8125rem;
  font-weight: 550;
  line-height: 1.35;
  color: var(--ui-bg);
  background: var(--ui-text-highlighted);
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .hint:popover-open {
    animation: hint 0.15s ease-out;
  }
  @keyframes hint {
    from {
      opacity: 0;
    }
  }
}
</style>
