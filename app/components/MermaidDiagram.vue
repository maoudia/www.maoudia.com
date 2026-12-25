<script setup lang="ts">
// The source is in the page for agents and search engines. The drawing replaces it in the browser, in the colors of the look.
const props = defineProps<{ code: string }>()
const { look, night, still } = useLook()
const { t } = useSite()
// One choice for every diagram, and the site remembers it.
const moving = useState('diagrams', () => true)
function toggle() { moving.value = !moving.value; try { localStorage.setItem('diagrams', moving.value ? 'on' : 'off') } catch { /* Storage can be off. */ } }
const svg = ref('')
const open = ref(false)
const id = `diagram-${useId().replace(/\W/g, '')}`
let turn = 0
const drawing = useTemplateRef('drawing')
let visible = false, stop = () => {}, watcher: IntersectionObserver | undefined

async function draw() {
  const now = ++turn
  const { default: mermaid } = await import('mermaid')
  const hex = (name: string) => `#${cssHex(name)}`
  const dark = night.value, ink = dark ? '#f1f5f9' : '#0f172a', line = dark ? '#94a3b8' : '#475569'
  mermaid.initialize({
    startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: '"Mona Sans Variable", sans-serif',
    themeVariables: {
      darkMode: dark, background: 'transparent', primaryColor: dark ? '#1e3a6e' : '#dbeafe', primaryBorderColor: '#3b82f6', primaryTextColor: ink,
      secondaryColor: dark ? '#6b3413' : '#ffedd5', secondaryBorderColor: '#f97316', secondaryTextColor: ink, tertiaryColor: hex('--ui-bg'), tertiaryTextColor: ink, tertiaryBorderColor: line,
      lineColor: line, textColor: ink, noteBkgColor: dark ? '#6b3413' : '#ffedd5', noteBorderColor: '#f97316', noteTextColor: ink, edgeLabelBackground: hex('--ui-bg'),
      actorBkg: dark ? '#1e3a6e' : '#dbeafe', actorBorder: '#3b82f6', actorTextColor: ink, signalColor: line, signalTextColor: ink, labelBoxBkgColor: hex('--ui-bg'), labelTextColor: ink, loopTextColor: ink, activationBkgColor: dark ? '#6b3413' : '#fed7aa', activationBorderColor: '#f97316',
    },
  })
  try { const result = await mermaid.render(`${id}-${now}`, withLogos(props.code)); if (now !== turn) return; svg.value = result.svg.replace(/ (?:role|aria-roledescription)="[^"]*"/, '').replace('<svg ', '<svg aria-hidden="true" '); await nextTick(); brand(); play() }
  catch (error) { console.error('Mermaid', error) }
}
/** Mermaid has no pictures in sequence diagrams: the logo goes in the box of the product. */
function brand() {
  for (const box of drawing.value?.querySelectorAll('rect.actor') ?? []) {
    const logo = logoOf(box.parentElement!.textContent!.trim())
    if (!logo) continue
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'image'), at = (key: string) => Number(box.getAttribute(key))
    for (const [key, value] of Object.entries({ href: logo, width: 28, height: 28, x: at('x') + 7, y: at('y') + at('height') / 2 - 14 })) image.setAttribute(key, String(value))
    box.after(image)
  }
}
/** Starts when the drawing is on the screen, and rests when it leaves. */
function play() {
  stop(); watcher?.disconnect()
  if (still() || !moving.value || !drawing.value) return
  let started = false
  watcher = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (visible && !started && drawing.value) { started = true; stop = animateDiagram(drawing.value, () => visible && !document.hidden) }
  }, { threshold: 0.25 })
  watcher.observe(drawing.value)
}
watch([() => look.value.energy === 0, moving], play)
onMounted(() => { try { if (localStorage.getItem('diagrams') === 'off') moving.value = false } catch { /* Storage can be off. */ } draw() })
watch(() => night.value, draw)
watch(() => look.value.hue, () => { clearTimeout(later); later = setTimeout(draw, 300) })
let later: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => { turn++; stop(); watcher?.disconnect(); clearTimeout(later) })
</script>

<template>
  <figure class="diagram pane r-pane not-prose relative my-8 p-4 sm:p-6">
    <!-- eslint-disable-next-line vue/no-v-html -- Mermaid cleans what it draws (securityLevel: strict), and the source is our own Markdown. -->
    <div v-if="svg" ref="drawing" class="drawing" role="img" :aria-label="t.diagram" v-html="svg" />
    <pre v-else tabindex="0" class="overflow-x-auto font-mono text-xs/5 text-toned">{{ code }}</pre>
    <figcaption class="mt-3 flex justify-end gap-1"><UButton v-if="svg && look.energy > 0" :label="moving ? t.diagramStop : t.diagramPlay" size="xs" color="neutral" variant="ghost" :icon="moving ? 'i-lucide-pause' : 'i-lucide-play'" @click="toggle" /><UButton :label="open ? t.diagramHide : t.diagramSource" size="xs" color="neutral" variant="ghost" icon="i-lucide-code-xml" @click="open = !open" /></figcaption>
    <pre v-if="open" class="well mt-2 overflow-x-auto rounded-lg p-4 font-mono text-xs/5" tabindex="0">{{ code }}</pre>
  </figure>
</template>

<style scoped>
.drawing :deep(svg) { display: block; margin: auto; max-width: 100%; height: auto; }
.drawing :deep(.node rect), .drawing :deep(rect.actor) { rx: calc(var(--round) * 14px); ry: calc(var(--round) * 14px); }
.drawing :deep(.cluster rect) { rx: calc(var(--round) * 20px); ry: calc(var(--round) * 20px); stroke-dasharray: 5 5; }
.drawing :deep(.edgePaths path) { stroke-width: 1.8px; }
</style>
