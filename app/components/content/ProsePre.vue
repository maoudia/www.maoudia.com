<script setup lang="ts">
// Code blocks as Nuxt UI draws them, written line by line as they enter the screen. ```mermaid blocks become diagrams.
import UPre from '@nuxt/ui/components/prose/Pre.vue'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ code?: string; language?: string; plain?: boolean }>()
const { still } = useLook()
/** A tree of files drawn with characters becomes real folders. */
const tree = computed(() =>
  (!props.language || props.language === 'text') && props.code ? readTree(props.code) : undefined,
)
const root = useTemplateRef('root')
let watcher: IntersectionObserver | undefined
onMounted(() => {
  const el = root.value
  // A block already on the screen stays as it is.
  if (!el || props.plain || still() || el.getBoundingClientRect().top < innerHeight) return
  el.querySelectorAll<HTMLElement>('.line').forEach((line, i) => line.style.setProperty('--n', String(Math.min(i, 24))))
  el.classList.add('waiting')
  watcher = new IntersectionObserver(
    ([entry]) => {
      if (entry!.isIntersecting) {
        watcher?.disconnect()
        el.classList.replace('waiting', 'writing')
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  watcher.observe(el)
})
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <LazyMermaidDiagram v-if="language === 'mermaid' && code" hydrate-on-visible :code="code"
    ><slot
  /></LazyMermaidDiagram>
  <div v-else-if="tree" class="pane r-pane my-5 p-4 sm:p-5"><FileTree :nodes="tree" /></div>
  <div v-else ref="root" class="code">
    <UPre tabindex="0" :code="code" :language="language" v-bind="$attrs"><slot /></UPre>
  </div>
</template>

<style>
.code.waiting .line {
  opacity: 0;
}
.code.writing .line {
  animation: line-in 0.5s calc(var(--n) * 45ms) cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes line-in {
  from {
    opacity: 0;
    transform: translateX(-14px);
    background: var(--agent-soft);
  }
}
@media print {
  .code.waiting .line {
    opacity: 1;
  }
}
</style>
