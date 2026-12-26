<script setup lang="ts">
// The three ways to work, told by one portrait in layers, like a layered app icon: they part when the pointer moves.
// Craft: the person alone. Boosted: an agent works beside them. Fusion: each has one half. Without WebGL, the photo stays.
// In Fusion a person can move the line between the two halves. The photo is never turned nor put in relief: it only slides, like a layer.
const props = defineProps<{ eager?: boolean }>()
const { look, still } = useLook()
const { t } = useSite()
const level = useLevel()
const split = useSplit(), held = ref(false)
const alone = computed(() => level.value === 'fusion' && split.value < 8)
/** Near an edge, the line goes all the way. */
function settle() { if (split.value < 8) split.value = 0; else if (split.value > 92) split.value = 100 }
const show = useState('show', () => false)
watch(level, () => { split.value = 50; held.value = false; document.documentElement.classList.remove('fused') })
// The line follows a mouse at once. A finger may only want to scroll: it moves the line once it goes sideways, or on a tap.
const line = useTemplateRef('line'); let from: number | undefined
function put(event: PointerEvent) { const box = (event.currentTarget as HTMLElement).getBoundingClientRect(); held.value = true; split.value = Math.round(Math.max(0, Math.min(100, (event.clientX - box.x) / box.width * 100)) * 2) / 2 }
function press(event: PointerEvent) { if (event.button) return; from = event.clientX; (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); if (event.pointerType === 'mouse') { put(event); line.value?.focus({ preventScroll: true }) } }
function drag(event: PointerEvent) { if (from !== undefined && (held.value || Math.abs(event.clientX - from) > 4)) put(event) }
function drop(event: PointerEvent) { if (from === undefined) return; if (event.type === 'pointerup') { put(event); settle() } from = undefined; held.value = false }
const canvas = useTemplateRef('canvas')
let cleanup = () => {}, gone = false

onMounted(async () => {
  await new Promise<void>((done) => onNuxtReady(() => done()))
  const el = canvas.value, box = el?.parentElement
  const [{ PerspectiveCamera, Scene }, { loadTwin }, { createRenderer }] = await Promise.all([import('three'), import('~/utils/portrait'), import('~/utils/stage')])
  if (gone) return
  const renderer = el && createRenderer(el)
  if (!renderer || !box) return
  const figure = box.parentElement!
  const portrait = await loadTwin().catch(() => undefined)
  if (gone || !portrait) { portrait?.dispose(); renderer.dispose(); return }
  const { twin, look: twinLook } = portrait
  const scene = new Scene(), camera = new PerspectiveCamera(22, 1, 0.1, 20)
  scene.add(twin)
  const FAR = 0.5 / Math.tan(camera.fov * Math.PI / 360)
  camera.position.z = FAR

  let frame = 0, visible = false, x = 0, y = 0, leanX = 0, leanY = 0, wide = 1
  const mix = { twin: 0, merge: 0, alone: 0 }
  function layout() {
    const scale = Math.min(devicePixelRatio, 2)
    renderer!.setPixelRatio(scale); renderer!.setSize(box!.clientWidth, box!.clientHeight, false)
    wide = camera.aspect = box!.clientWidth / box!.clientHeight; camera.updateProjectionMatrix()
    twinLook.size.value = box!.clientHeight * scale * FAR * 0.0086; wake()
  }
  function tick(now: number) {
    const quiet = still(), energy = quiet ? 0 : 0.4 + look.value.energy, time = quiet ? 2.4 : now / 1000, ease = quiet ? 1 : 0.055
    mix.twin += (Number(level.value !== 'hand') - mix.twin) * ease
    mix.merge += (Number(level.value === 'fusion') - mix.merge) * ease
    mix.alone += (Number(alone.value) - mix.alone) * ease
    // Alone, the twin gets its relief back and looks around.
    const free = 1 - mix.merge * (1 - mix.alone)
    const apart = mix.twin * (1 - mix.merge), room = Math.min(0.34, Math.max(0.12, (wide - 0.75) * 0.5))
    twin.position.set(apart * room * 1.15, apart * 0.015, -apart * 0.32 - 0.004)
    twinLook.time.value = time; twinLook.shown.value = mix.twin; twinLook.merge.value = mix.merge; twinLook.free.value = free; twinLook.seam.value = (split.value / 100 - 0.5) * wide
    leanX += ((quiet ? 0 : x + Math.sin(time * 0.6) * 0.25 * energy) - leanX) * (quiet ? 1 : 0.07); leanY += ((quiet ? 0 : y) - leanY) * (quiet ? 1 : 0.07)
    twin.rotation.set(leanY * 0.05 * free, (leanX * 0.16 + mix.alone * Math.sin(time * 0.9) * 0.14 * energy) * free, 0)
    for (const [name, value] of Object.entries({ '--x': leanX, '--y': leanY, '--apart': apart * room * 0.72, '--merge': mix.merge })) figure.style.setProperty(name, value.toFixed(4))
    renderer!.render(scene, camera)
    frame = visible && !document.hidden && !quiet ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
  const follow = (event: PointerEvent) => { const at = box.getBoundingClientRect(); x = Math.max(-1, Math.min(1, (event.clientX - at.x - at.width / 2) / innerWidth * 1.8)); y = Math.max(-1, Math.min(1, (event.clientY - at.y - at.height / 2) / innerHeight * 1.5)) }
  addEventListener('pointermove', follow, { passive: true }); document.addEventListener('visibilitychange', wake)
  const size = new ResizeObserver(layout); size.observe(box)
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) wake() }); seen.observe(box)
  const stop = watch([look, level, split], wake)
  wake()
  cleanup = () => { stop(); size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); removeEventListener('pointermove', follow); document.removeEventListener('visibilitychange', wake); portrait.dispose(); renderer.dispose() }
})
onBeforeUnmount(() => { gone = true; cleanup() })
</script>

<template>
  <figure class="portrait relative" :class="[level, held && 'held', (split < 1 || split > 99) && 'edge', alone && 'alone']" :style="{ '--split': split / 100 }">
    <div class="tile" aria-hidden="true"><i class="plate one" /><i class="plate two" /><i class="agent-half" /></div>
    <div class="who">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
      <img src="/images/moncef-bust.webp" :alt="t.avatar.alt" width="1153" height="1025" :loading="props.eager ? 'eager' : 'lazy'" :fetchpriority="props.eager ? 'high' : 'auto'">
    </div>
    <AutoPilot v-if="alone" />
    <template v-if="level === 'fusion'">
      <span class="seam" aria-hidden="true"><i><UIcon name="i-lucide-chevrons-left-right" /></i></span>
      <div class="grab" @pointerdown="press" @pointermove="drag" @pointerup="drop" @pointercancel="drop" />
      <input ref="line" v-model.number="split" type="range" min="0" max="100" step="0.5" :aria-label="t.avatar.split" class="slide" @change="settle">
      <button type="button" class="launch" :aria-label="t.show.launch" @click="show = true"><UIcon name="i-lucide-sparkles" /><b>{{ t.show.launch }}</b></button>
    </template>
    <figcaption class="name">
      <span class="block text-lg font-semibold leading-tight">Moncef AOUDIA</span><span class="text-sm">{{ t.role }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
/* Back to front: the tile, two plates of glass, the half of the agent, the person who comes out of the tile, their name. */
.portrait { container-type: size; --x: 0; --y: 0; --apart: 0; --merge: 0; --edge: 2.25rem; perspective: 1100px; text-align: left; }
.tile { position: absolute; inset: 15% 0 0; overflow: hidden; border-radius: var(--edge); background: linear-gradient(170deg, #ffb067, #ff6a13 75%); box-shadow: 0 1.5rem 3rem -1.2rem color-mix(in oklab, #ff6a13 45%, transparent), inset 0 1.5px 0 #ffffff90, inset 0 0 0 1px #ffffff40; }
.plate { position: absolute; aspect-ratio: 1; border-radius: 22%; border: 1.5px solid #ffffff70; background: linear-gradient(145deg, #ffffff66, #ffffff12 60%); box-shadow: 0 1.2rem 2.5rem -0.8rem #7a2d0055; }
.one { height: 96%; left: 4%; top: 12%; rotate: -14deg; translate: calc(var(--x) * -22px) calc(var(--y) * -14px); }
.two { height: 74%; right: 3%; top: 8%; rotate: 16deg; translate: calc(var(--x) * -12px) calc(var(--y) * -8px); }
.agent-half { position: absolute; inset: 8% -70% -20% 108%; border-radius: 22%; rotate: 13deg; background: linear-gradient(190deg, #60a5fa, #1d4ed8 75%); box-shadow: inset 1.5px 1.5px 0 #ffffff90, -1rem 0 2.5rem -0.5rem #1e3a8a66; transition: inset 0.9s cubic-bezier(0.2, 0.9, 0.25, 1), rotate 0.9s, border-radius 0.9s; }
.boosted .agent-half { inset: 8% -22% -20% 50%; translate: calc(var(--x) * -8px) calc(var(--y) * -5px); }
.fusion .agent-half { inset: 0 0 0 calc(var(--split) * 100%); border-radius: 0; rotate: 0deg; }
.held .agent-half { transition: none; }
.who { container-type: size; position: absolute; inset: 0; overflow: hidden; border-radius: 0 0 var(--edge) var(--edge); }
img { position: absolute; bottom: 0; left: 50%; height: 100%; width: auto; max-width: none; transform: translate(calc(-50% + 1.85cqh - var(--apart) * 100cqh + var(--x) * (1 - var(--merge)) * 5px)); clip-path: inset(0 calc(var(--merge) * (58.1cqh - (var(--split) - 0.5) * 100cqw)) 0 0); }
.seam { position: absolute; inset: 0 auto 0 calc(var(--split) * 100%); width: 2px; margin-left: -1px; background: linear-gradient(transparent, #fff 18%); animation: arrive 0.4s 0.6s both; }
.edge .seam { background: none; }
.seam i { position: absolute; top: 72%; left: clamp(1.7rem - var(--split) * 100cqw, 50%, 100cqw - var(--split) * 100cqw - 1.7rem); display: grid; place-items: center; width: 2.75rem; height: 2.75rem; translate: -50% -50%; border-radius: 50%; font-size: 1.25rem; color: #0f172a; background: #fffffff0; box-shadow: 0 0.6rem 1.4rem -0.4rem #0009, inset 0 0 0 1px #fff; }
@keyframes arrive { from { opacity: 0; } }
/* The native slider keeps the keyboard and screen readers. The mouse and the finger go through .grab: on a phone, a native slider only moves by its thumb. */
.grab { position: absolute; inset: 0; cursor: ew-resize; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.slide { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.seam:has(~ .slide:focus-visible) i { outline: 3px solid var(--ui-primary); outline-offset: 2px; }
/* It opens the show. */
.launch { position: absolute; right: 1rem; bottom: 1rem; display: flex; align-items: center; gap: 0.6rem; padding: 0.8rem 1.4rem; border-radius: 99px; font-weight: 640; color: #0f172a; background: #fff; box-shadow: 0 1rem 2rem -0.8rem #0008; cursor: pointer; transition: scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1); }
.launch:hover { scale: 1.05; } .launch:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 3px; } .launch .iconify { font-size: 1.2rem; color: #c2410c; }
.launch::before { content: ''; position: absolute; inset: -4px; border-radius: inherit; border: 2px solid #fff; opacity: 0; }
@media (prefers-reduced-motion: no-preference) { .launch::before { animation: call 2.4s ease-out infinite; } @keyframes call { 0% { opacity: 0.9; } 70%, 100% { opacity: 0; inset: -14px; } } }
.name { transition: opacity 0.3s; pointer-events: none; position: absolute; left: 1rem; bottom: 1rem; padding: 0.7rem 1.6rem; border-radius: 99px; color: #fff; background: linear-gradient(140deg, #33415599, #0f172acc); border: 1px solid #ffffff45; box-shadow: 0 1rem 2rem -0.8rem #0008, inset 0 1px 0 #ffffff55; backdrop-filter: blur(14px) saturate(1.6); translate: calc(var(--x) * 16px) calc(var(--y) * 10px); }
@container (max-width: 26rem) { .seam i { top: 70%; } .launch { right: 0.75rem; bottom: auto; top: 18%; padding: 0.7rem; } .launch b { display: none; } .name { left: 0.75rem; bottom: 0.75rem; padding: 0.45rem 1.15rem; font-size: 0.8125rem; line-height: 1.3; } }
</style>
