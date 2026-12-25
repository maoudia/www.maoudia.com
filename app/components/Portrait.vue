<script setup lang="ts">
// The three ways to work, told by one portrait in layers, like a layered app icon: they part when the pointer moves.
// Craft: the person alone. Boosted: an agent works beside them. Fusion: each has one half. Without WebGL, the photo stays.
const props = defineProps<{ eager?: boolean }>()
const { look, still } = useLook()
const { t, lang } = useSite()
const level = useLevel()
const canvas = useTemplateRef('canvas'), ready = ref(false)
let cleanup = () => {}, gone = false

onMounted(async () => {
  await new Promise<void>((done) => onNuxtReady(() => done()))
  const el = canvas.value, box = el?.parentElement
  const [{ Group, PerspectiveCamera, Scene }, { loadPortrait }, { createRenderer }] = await Promise.all([import('three'), import('~/utils/portrait'), import('~/utils/stage')])
  if (gone) return
  const renderer = el && createRenderer(el)
  if (!renderer || !box) return
  const portrait = await loadPortrait().catch(() => undefined)
  if (gone || !portrait) { portrait?.dispose(); renderer.dispose(); return }
  const { person, twin, look: twinLook } = portrait
  const scene = new Scene(), camera = new PerspectiveCamera(22, 1, 0.1, 20), all = new Group()
  all.add(person, twin); scene.add(all)
  const FAR = 0.5 / Math.tan(camera.fov * Math.PI / 360)
  camera.position.z = FAR

  let frame = 0, visible = false, x = 0, y = 0, wide = 1
  const mix = { twin: 0, merge: 0 }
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
    const apart = mix.twin * (1 - mix.merge), room = Math.min(0.34, Math.max(0.12, (wide - 0.75) * 0.5))
    person.position.x = -apart * room * 0.72
    twin.position.set(apart * room * 1.15, apart * 0.015, -apart * 0.32 - 0.004)
    twinLook.time.value = time; twinLook.shown.value = mix.twin; twinLook.merge.value = mix.merge
    all.rotation.y += ((quiet ? 0 : x * 0.24 + Math.sin(time * 0.6) * 0.06 * energy) - all.rotation.y) * (quiet ? 1 : 0.07)
    all.rotation.x += ((quiet ? 0 : y * 0.07) - all.rotation.x) * (quiet ? 1 : 0.07)
    box!.style.setProperty('--x', (all.rotation.y / 0.24).toFixed(3)); box!.style.setProperty('--y', (all.rotation.x / 0.07).toFixed(3))
    renderer!.render(scene, camera); ready.value = true
    frame = visible && !document.hidden && !quiet ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
  const follow = (event: PointerEvent) => { const at = box.getBoundingClientRect(); x = Math.max(-1, Math.min(1, (event.clientX - at.x - at.width / 2) / innerWidth * 1.8)); y = Math.max(-1, Math.min(1, (event.clientY - at.y - at.height / 2) / innerHeight * 1.5)) }
  addEventListener('pointermove', follow, { passive: true }); document.addEventListener('visibilitychange', wake)
  const size = new ResizeObserver(layout); size.observe(box)
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) wake() }); seen.observe(box)
  const stop = watch([look, level], wake)
  wake()
  cleanup = () => { stop(); size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); removeEventListener('pointermove', follow); document.removeEventListener('visibilitychange', wake); portrait.dispose(); renderer.dispose() }
})
onBeforeUnmount(() => { gone = true; cleanup() })
</script>

<template>
  <figure class="portrait relative" :class="level">
    <div class="tile" aria-hidden="true"><i class="plate one" /><i class="plate two" /><i class="agent-half" /></div>
    <div class="who">
      <img src="/images/moncef-bust.webp" :alt="t.avatar.alt" width="720" height="640" :loading="props.eager ? 'eager' : 'lazy'" :fetchpriority="props.eager ? 'high' : 'auto'" class="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2" :class="ready && 'opacity-0'">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
    </div>
    <figcaption class="name">
      <span class="block text-lg font-semibold leading-tight">Moncef Aoudia</span><span class="text-sm">{{ lang === 'fr' ? 'Tech lead, Lille' : 'Tech lead, Lille, France' }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
/* Back to front: the tile, two plates of glass, the half of the agent, the person who comes out of the tile, their name. */
.portrait { --x: 0; --y: 0; --edge: calc(var(--round) * 2.6rem); perspective: 1100px; text-align: left; }
.tile { position: absolute; inset: 15% 0 0; overflow: hidden; border-radius: var(--edge); background: linear-gradient(170deg, #ffb067, #ff6a13 75%); box-shadow: 0 1.5rem 3rem -1.2rem color-mix(in oklab, #ff6a13 45%, transparent), inset 0 1.5px 0 #ffffff90, inset 0 0 0 1px #ffffff40; }
.plate { position: absolute; aspect-ratio: 1; border-radius: 22%; border: 1.5px solid #ffffff70; background: linear-gradient(145deg, #ffffff66, #ffffff12 60%); box-shadow: 0 1.2rem 2.5rem -0.8rem #7a2d0055; }
.one { height: 96%; left: 4%; top: 12%; rotate: -14deg; translate: calc(var(--x) * -22px) calc(var(--y) * -14px); }
.two { height: 74%; right: 3%; top: 8%; rotate: 16deg; translate: calc(var(--x) * -12px) calc(var(--y) * -8px); }
.agent-half { position: absolute; inset: 8% -70% -20% 108%; border-radius: 22%; rotate: 13deg; background: linear-gradient(190deg, #60a5fa, #1d4ed8 75%); box-shadow: inset 1.5px 1.5px 0 #ffffff90, -1rem 0 2.5rem -0.5rem #1e3a8a66; transition: inset 0.9s cubic-bezier(0.2, 0.9, 0.25, 1), rotate 0.9s, border-radius 0.9s; }
.boosted .agent-half { inset: 8% -22% -20% 50%; translate: calc(var(--x) * -8px) calc(var(--y) * -5px); }
.fusion .agent-half { inset: 0 0 0 50%; border-radius: 0; rotate: 0deg; }
.who { position: absolute; inset: 0; overflow: hidden; border-radius: 0 0 var(--edge) var(--edge); }
.name { position: absolute; left: 1rem; bottom: 1rem; padding: 0.7rem 1.1rem; border-radius: calc(var(--round) * 1.5rem); color: #fff; background: linear-gradient(140deg, #33415599, #0f172acc); border: 1px solid #ffffff45; box-shadow: 0 1rem 2rem -0.8rem #0008, inset 0 1px 0 #ffffff55; backdrop-filter: blur(14px) saturate(1.6); translate: calc(var(--x) * 16px) calc(var(--y) * 10px); }
</style>
