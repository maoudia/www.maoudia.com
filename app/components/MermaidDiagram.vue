<script setup lang="ts">
// The source is in the page for agents and search engines. The drawing replaces it in the browser, in the colors of the look.
const props = defineProps<{ code: string }>()
const { look, night, still } = useLook()
const { t } = useSite()
// One choice for every diagram, and the site remembers it.
const moving = useState('diagrams', () => true)
function toggle() {
  moving.value = !moving.value
  try {
    localStorage.setItem('diagrams', moving.value ? 'on' : 'off')
  } catch {
    /* Storage can be off. */
  }
}
const svg = ref('')
const wide = ref(0)
const open = ref(false)
const id = `diagram-${useId().replace(/\W/g, '')}`
let turn = 0
const drawing = useTemplateRef('drawing')
let visible = false
let stop = () => {}
let watcher: IntersectionObserver | undefined

async function draw() {
  const now = ++turn
  const { default: mermaid } = await import('mermaid')
  const hex = (name: string) => `#${cssHex(name)}`
  const ink = hex('--ui-text-highlighted')
  const line = hex('--ui-text-muted')
  const sheet = hex('--ui-bg')
  const agent = hex('--agent')
  const person = hex('--person')
  const tint = (name: string) => `#${cssHex(name, '--ui-bg', night.value ? 0.34 : 0.17)}`
  const blue = tint('--agent')
  const orange = tint('--person')
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: '"Mona Sans Variable", sans-serif',
    themeVariables: {
      darkMode: night.value,
      background: 'transparent',
      primaryColor: blue,
      primaryBorderColor: agent,
      primaryTextColor: ink,
      secondaryColor: orange,
      secondaryBorderColor: person,
      secondaryTextColor: ink,
      tertiaryColor: sheet,
      tertiaryTextColor: ink,
      tertiaryBorderColor: line,
      lineColor: line,
      textColor: ink,
      noteBkgColor: orange,
      noteBorderColor: person,
      noteTextColor: ink,
      edgeLabelBackground: sheet,
      actorBkg: blue,
      actorBorder: agent,
      actorTextColor: ink,
      signalColor: line,
      signalTextColor: ink,
      labelBoxBkgColor: sheet,
      labelTextColor: ink,
      loopTextColor: ink,
      activationBkgColor: orange,
      activationBorderColor: person,
    },
  })
  try {
    const result = await mermaid.render(`${id}-${now}`, withLogos(props.code.replaceAll('#f97316', person)))
    if (now !== turn) return
    wide.value = Number(/viewBox="\S+ \S+ ([\d.]+)/.exec(result.svg)?.[1] ?? 0)
    svg.value = result.svg
      .replace(/ (?:role|aria-roledescription)="[^"]*"/, '')
      .replace('<svg ', '<svg aria-hidden="true" ')
    await nextTick()
    brand()
    play()
  } catch (error) {
    console.error('Mermaid', error)
  }
}
/** Mermaid has no pictures in sequence diagrams: the logo goes in the box of the product. */
function brand() {
  for (const box of drawing.value?.querySelectorAll('rect.actor') ?? []) {
    const logo = logoOf(box.parentElement!.textContent!.trim())
    if (!logo) continue
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'image')
    const at = (key: string) => Number(box.getAttribute(key))
    for (const [key, value] of Object.entries({
      href: logo,
      width: 28,
      height: 28,
      x: at('x') + 7,
      y: at('y') + at('height') / 2 - 14,
    }))
      image.setAttribute(key, String(value))
    box.after(image)
  }
}
/** Starts when the drawing is on the screen, and rests when it leaves. */
function play() {
  stop()
  watcher?.disconnect()
  if (still() || !moving.value || !drawing.value) return
  let started = false
  watcher = new IntersectionObserver(
    ([entry]) => {
      visible = entry!.isIntersecting
      if (visible && !started && drawing.value) {
        started = true
        stop = animateDiagram(drawing.value, () => visible && !document.hidden)
      }
    },
    { threshold: 0.25 },
  )
  watcher.observe(drawing.value)
}
watch([() => look.value.energy === 0, moving], play)
onMounted(() => {
  try {
    if (localStorage.getItem('diagrams') === 'off') moving.value = false
  } catch {
    /* Storage can be off. */
  }
  draw()
})
watch(() => night.value, draw)
watch(
  () => look.value.hue,
  () => {
    clearTimeout(later)
    later = setTimeout(draw, 300)
  },
)
let later: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => {
  turn++
  stop()
  watcher?.disconnect()
  clearTimeout(later)
})
</script>

<template>
  <figure class="diagram pane r-pane not-prose relative my-8 p-4 sm:p-6">
    <ZoomFrame v-if="svg">
      <!-- eslint-disable-next-line vue/no-v-html -- Mermaid cleans what it draws (securityLevel: strict), and the source is our own Markdown. -->
      <div
        ref="drawing"
        class="drawing"
        :style="{ '--wide': `${wide}px` }"
        role="img"
        :aria-label="t.diagram"
        v-html="svg"
      />
      <template #tools>
        <button
          v-if="look.energy > 0"
          type="button"
          :aria-label="moving ? t.diagramStop : t.diagramPlay"
          :data-hint="moving ? t.diagramStop : t.diagramPlay"
          @click="toggle"
        >
          <UIcon :name="moving ? 'i-lucide-pause' : 'i-lucide-play'" />
        </button>
        <button
          type="button"
          :aria-label="open ? t.diagramHide : t.diagramSource"
          :data-hint="open ? t.diagramHide : t.diagramSource"
          :aria-expanded="open"
          @click="open = !open"
        >
          <UIcon name="i-lucide-code-xml" />
        </button>
      </template>
    </ZoomFrame>
    <pre
      v-else
      tabindex="0"
      class="shiki overflow-x-auto font-mono text-xs/5 text-toned"
    ><code><slot>{{ code }}</slot></code></pre>
    <pre
      v-if="open"
      class="shiki well mt-2 overflow-x-auto rounded-(--r-in) p-4 font-mono text-xs/5"
      tabindex="0"
    ><code><slot>{{ code }}</slot></code></pre>
  </figure>
</template>

<style>
.zoom-frame.full .drawing {
  height: 100%;
}
.drawing svg {
  display: block;
  margin: auto;
  width: 100%;
  max-width: calc(var(--wide) * var(--zoom, 1)) !important;
  height: auto;
}
.zoom-frame.full .drawing svg {
  max-width: none !important;
  height: 100%;
}
.drawing :is(.node rect, rect.actor) {
  rx: 14px;
  ry: 14px;
  stroke-width: 1.5px !important;
}
.drawing .cluster rect {
  rx: 20px;
  ry: 20px;
  stroke-dasharray: 5 5;
}
.drawing .edgePaths path {
  stroke-width: 1.8px;
}
/* The three materials, as on the panels. */
[data-material='glass'] .drawing :is(.node rect, .node polygon, rect.actor) {
  filter: drop-shadow(0 5px 6px color-mix(in oklab, var(--shade) 34%, transparent));
}
[data-material='soft'] .drawing :is(.node rect, .node polygon, rect.actor) {
  stroke: transparent !important;
  filter: drop-shadow(-2px -2px 3px var(--lit))
    drop-shadow(3px 4px 5px color-mix(in oklab, var(--shade) 60%, transparent));
}
[data-material='matte'] .drawing :is(.node rect, .node polygon, rect.actor) {
  rx: 7px;
  ry: 7px;
  stroke: var(--ui-text-highlighted) !important;
  filter: drop-shadow(3px 3px 0 color-mix(in oklab, var(--shade) 40%, transparent));
}
</style>
