<script setup lang="ts">
// The source is in the page for agents and search engines. The drawing replaces it in the browser, in the colors of the look.
const props = defineProps<{ code: string }>()
const { look, night, still } = useLook()
const { t } = useSite()
// One choice for every diagram, and the site remembers it.
const moving = useState('diagrams', () => true)
function toggle() {
  moving.value = !moving.value
  saveText('diagrams', moving.value ? 'on' : 'off')
}
const svg = ref('')
const wide = ref(0)
const open = ref(false)
const frame = computed(() => ({ style: { '--wide': `${wide.value}px` }, role: 'img', 'aria-label': t.value.diagram }))
const id = `diagram-${useId().replace(/\W/g, '')}`
let turn = 0
const drawing = useTemplateRef('drawing')
let visible = false
let stop = () => {}
let watcher: IntersectionObserver | undefined

/** The colors of the look, under the names Mermaid gives them. */
function themeOf(dark: boolean) {
  const color = (name: string) => `#${cssHex(name)}`
  const tint = (name: string) => `#${cssHex(name, '--ui-bg', dark ? 0.34 : 0.17)}`
  const ink = color('--ui-text-highlighted')
  const line = color('--ui-text-muted')
  const paper = color('--ui-bg')
  const agent = color('--agent')
  const person = color('--person')
  const blue = tint('--agent')
  const orange = tint('--person')
  return {
    darkMode: dark,
    background: 'transparent',
    primaryColor: blue,
    primaryBorderColor: agent,
    primaryTextColor: ink,
    secondaryColor: orange,
    secondaryBorderColor: person,
    secondaryTextColor: ink,
    tertiaryColor: paper,
    tertiaryTextColor: ink,
    tertiaryBorderColor: line,
    lineColor: line,
    textColor: ink,
    noteBkgColor: orange,
    noteBorderColor: person,
    noteTextColor: ink,
    edgeLabelBackground: paper,
    actorBkg: blue,
    actorBorder: agent,
    actorTextColor: ink,
    signalColor: line,
    signalTextColor: ink,
    labelBoxBkgColor: paper,
    labelTextColor: ink,
    loopTextColor: ink,
    activationBkgColor: orange,
    activationBorderColor: person,
  }
}
/** The drawing is named by its frame, so its own names are taken away. */
const withoutNames = (source: string) =>
  source.replace(/ (?:role|aria-roledescription)="[^"]*"/, '').replace('<svg ', '<svg aria-hidden="true" ')
async function draw() {
  const now = ++turn
  const { default: mermaid } = await import('mermaid')
  const themeVariables = themeOf(night.value)
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: '"Mona Sans Variable", sans-serif',
    themeVariables,
    sequence: { width: 180 },
  })
  try {
    const source = withLogos(props.code.replaceAll('#f97316', themeVariables.secondaryBorderColor))
    const result = await mermaid.render(`${id}-${now}`, source)
    if (now !== turn) return
    wide.value = Number(/viewBox="\S+ \S+ ([\d.]+)/.exec(result.svg)?.[1] ?? 0)
    svg.value = withoutNames(result.svg)
    await nextTick()
    addLogos()
    play()
  } catch (error) {
    console.error('Mermaid', error)
  }
}
const LOGO = 28
/** Mermaid has no pictures in sequence diagrams: the logo goes in the box of the product. */
function addLogos() {
  for (const box of drawing.value?.querySelectorAll('rect.actor') ?? []) {
    const logo = pictureOf(box.parentElement!.textContent!.trim())
    if (!logo) continue
    const read = (key: string) => Number(box.getAttribute(key))
    const image = document.createElementNS('http://www.w3.org/2000/svg', 'image')
    image.setAttribute('href', logo)
    image.setAttribute('width', String(LOGO))
    image.setAttribute('height', String(LOGO))
    image.setAttribute('x', String(read('x') + 7))
    image.setAttribute('y', String(read('y') + read('height') / 2 - LOGO / 2))
    box.after(image)
    // The name leaves its place to the logo.
    for (const name of box.parentElement!.querySelectorAll('text, tspan'))
      if (name.hasAttribute('x')) name.setAttribute('x', String(Number(name.getAttribute('x')) + LOGO / 2 + 2))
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
  if (savedText('diagrams') === 'off') moving.value = false
  draw()
})
watch(() => night.value, draw)
let later: ReturnType<typeof setTimeout> | undefined
watch(
  () => look.value.hue,
  () => {
    clearTimeout(later)
    later = setTimeout(draw, 300)
  },
)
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
      <div ref="drawing" class="drawing" v-bind="frame" v-html="svg" />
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
