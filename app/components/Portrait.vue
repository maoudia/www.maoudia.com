<script setup lang="ts">
// The three ways to work, told by one portrait in layers, like a layered app icon: they part when the pointer moves.
// Craft: the person alone. Boosted: an agent works beside them. Fusion: each has one half, and the steps of a delivery turn green around them. Without WebGL, the photo stays.
// The photo is never turned nor put in relief: it only slides, like a layer.
const props = defineProps<{ eager?: boolean }>()
const { look, still } = useLook()
const { t } = useSite()
const level = useLevel()
const show = useState('show', () => false)
const call = computed(() => (level.value === 'fusion' ? t.value.show.again : t.value.show.launch))
function launch() {
  level.value = 'fusion'
  show.value = true
}
watch(level, () => document.documentElement.classList.remove('fused'))
const canvas = useTemplateRef('canvas')
let cleanup = () => {}
let gone = false

onMounted(async () => {
  await new Promise<void>((done) => onNuxtReady(() => done()))
  const el = canvas.value
  const box = el?.parentElement
  const [{ PerspectiveCamera, Scene }, { loadTwin }, { createRenderer }] = await Promise.all([
    import('three'),
    import('~/scenes/portrait'),
    import('~/scenes/stage'),
  ])
  if (gone) return
  const renderer = el && createRenderer(el)
  if (!renderer || !box) return
  const figure = box.parentElement!
  const portrait = await loadTwin().catch(() => undefined)
  if (gone || !portrait) {
    portrait?.dispose()
    renderer.dispose()
    return
  }
  const { twin, look: twinLook } = portrait
  const scene = new Scene()
  const camera = new PerspectiveCamera(22, 1, 0.1, 20)
  scene.add(twin)
  const FAR = 0.5 / Math.tan((camera.fov * Math.PI) / 360)
  camera.position.z = FAR

  let frame = 0
  let before = 0
  let visible = false
  let x = 0
  let y = 0
  let leanX = 0
  let leanY = 0
  let wide = 1
  const mix = { twin: 0, merge: 0 }
  const written: Record<string, string> = {}
  // Under a finger the layers stay still: moving them makes a phone paint the whole tile again, 60 times a second.
  const touch = matchMedia('(pointer: coarse)').matches
  function layout() {
    const scale = Math.min(devicePixelRatio, 2)
    renderer!.setPixelRatio(scale)
    renderer!.setSize(box!.clientWidth, box!.clientHeight, false)
    wide = camera.aspect = box!.clientWidth / box!.clientHeight
    camera.updateProjectionMatrix()
    twinLook.size.value = box!.clientHeight * scale * FAR * 0.0086
    wake()
  }
  function tick(now: number) {
    const quiet = still()
    const energy = quiet || touch ? 0 : 0.4 + look.value.energy
    const time = quiet ? 2.4 : now / 1000
    const dt = Math.min(0.1, (now - before) / 1000)
    const ease = quiet ? 1 : 1 - Math.exp(-dt * 3.4)
    const lean = quiet ? 1 : 1 - Math.exp(-dt * 4.4)
    before = now
    mix.twin += (Number(level.value !== 'hand') - mix.twin) * ease
    mix.merge += (Number(level.value === 'fusion') - mix.merge) * ease
    // Merged, the twin lies flat on the photo, so that the two halves meet.
    const free = 1 - mix.merge
    const apart = mix.twin * (1 - mix.merge)
    const room = Math.min(0.34, Math.max(0.12, (wide - 0.75) * 0.5))
    twin.position.set(apart * room * 1.15, apart * 0.015, -apart * 0.32 - 0.004)
    twinLook.time.value = time
    twinLook.shown.value = mix.twin
    twinLook.merge.value = mix.merge
    twinLook.free.value = free
    twinLook.seam.value = 0
    leanX += ((quiet ? 0 : x + Math.sin(time * 0.6) * 0.25 * energy) - leanX) * lean
    leanY += ((quiet ? 0 : y) - leanY) * lean
    twin.rotation.set(leanY * 0.05 * free, leanX * 0.16 * free, 0)
    for (const [name, value] of Object.entries({
      '--x': leanX,
      '--y': leanY,
      '--apart': apart * room * 0.72,
      '--merge': mix.merge,
    })) {
      const text = value.toFixed(3)
      if (written[name] !== text) figure.style.setProperty(name, (written[name] = text))
    }
    renderer!.render(scene, camera)
    frame = visible && !document.hidden && !quiet ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const follow = (event: PointerEvent) => {
    const at = box.getBoundingClientRect()
    x = Math.max(-1, Math.min(1, ((event.clientX - at.x - at.width / 2) / innerWidth) * 1.8))
    y = Math.max(-1, Math.min(1, ((event.clientY - at.y - at.height / 2) / innerHeight) * 1.5))
  }
  addEventListener('pointermove', follow, { passive: true })
  document.addEventListener('visibilitychange', wake)
  const size = new ResizeObserver(layout)
  size.observe(box)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (visible) wake()
  })
  seen.observe(box)
  const stop = watch([look, level], wake)
  wake()
  cleanup = () => {
    stop()
    size.disconnect()
    seen.disconnect()
    cancelAnimationFrame(frame)
    removeEventListener('pointermove', follow)
    document.removeEventListener('visibilitychange', wake)
    portrait.dispose()
    renderer.dispose()
  }
})
onBeforeUnmount(() => {
  gone = true
  cleanup()
})
</script>

<template>
  <figure class="portrait relative" :class="level">
    <div class="tile" aria-hidden="true"><i class="plate one" /><i class="plate two" /><i class="agent-half" /></div>
    <div class="who">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
      <img
        src="/images/moncef-bust.webp"
        :alt="t.avatar.alt"
        width="1153"
        height="1025"
        :loading="props.eager ? 'eager' : 'lazy'"
        :fetchpriority="props.eager ? 'high' : 'auto'"
      />
    </div>
    <AutoPilot v-if="level === 'fusion'" />
    <!-- Always there: the shortest way to the fusion. -->
    <button type="button" class="launch" data-hint="fusion" :aria-label="call" @click="launch">
      <UIcon name="i-lucide-sparkles" />
    </button>
    <figcaption class="name">
      <span class="block text-lg font-semibold leading-tight">Moncef AOUDIA</span
      ><span class="text-sm">{{ t.role }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
/* Back to front: the tile, two plates of glass, the half of the agent, the person who comes out of the tile, their name. */
.portrait {
  container-type: size;
  --x: 0;
  --y: 0;
  --apart: 0;
  --merge: 0;
  --edge: 2.25rem;
  perspective: 1100px;
  text-align: left;
}
.tile {
  position: absolute;
  inset: 15% 0 0;
  overflow: hidden;
  border-radius: var(--edge);
  background: linear-gradient(170deg, #ffb067, #ff6a13 75%);
  box-shadow:
    0 1.5rem 3rem -1.2rem color-mix(in oklab, #ff6a13 45%, transparent),
    inset 0 1.5px 0 #ffffff90,
    inset 0 0 0 1px #ffffff40;
}
.plate {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 22%;
  border: 1.5px solid #ffffff70;
  background: linear-gradient(145deg, #ffffff66, #ffffff12 60%);
  box-shadow: 0 1.2rem 2.5rem -0.8rem #7a2d0055;
}
.one {
  height: 96%;
  left: 4%;
  top: 12%;
  rotate: -14deg;
  translate: calc(var(--x) * -22px) calc(var(--y) * -14px);
}
.two {
  height: 74%;
  right: 3%;
  top: 8%;
  rotate: 16deg;
  translate: calc(var(--x) * -12px) calc(var(--y) * -8px);
}
.agent-half {
  position: absolute;
  inset: 8% -70% -20% 108%;
  border-radius: 22%;
  rotate: 13deg;
  background: linear-gradient(190deg, #60a5fa, #1d4ed8 75%);
  box-shadow:
    inset 1.5px 1.5px 0 #ffffff90,
    -1rem 0 2.5rem -0.5rem #1e3a8a66;
  transition:
    inset 0.9s cubic-bezier(0.2, 0.9, 0.25, 1),
    rotate 0.9s,
    border-radius 0.9s;
}
.boosted .agent-half {
  inset: 8% -22% -20% 50%;
  translate: calc(var(--x) * -8px) calc(var(--y) * -5px);
}
.fusion .agent-half {
  inset: 0 0 0 50%;
  border-radius: 0;
  rotate: 0deg;
}
.who {
  container-type: size;
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 0 0 var(--edge) var(--edge);
}
img {
  position: absolute;
  bottom: 0;
  left: 50%;
  height: 100%;
  width: auto;
  max-width: none;
  transform: translate(calc(-50% + 1.85cqh - var(--apart) * 100cqh + var(--x) * (1 - var(--merge)) * 5px));
  clip-path: inset(0 calc(var(--merge) * 58.1cqh) 0 0);
}
/* It opens the show. */
.launch {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  background: #ffffffe6;
  box-shadow: 0 0.6rem 1.2rem -0.5rem #0008;
  cursor: pointer;
  transition: scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1);
}
.launch:hover {
  scale: 1.1;
  background: #fff;
}
.launch:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
.launch .iconify {
  font-size: 1.2rem;
  color: #c2410c;
}
.launch::before {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: inherit;
  border: 2px solid #fff;
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .launch::before {
    animation: call 2.4s 2s ease-out 3;
  }
  @keyframes call {
    0% {
      opacity: 0.9;
    }
    70%,
    100% {
      opacity: 0;
      inset: -14px;
    }
  }
}
.name {
  transition: opacity 0.3s;
  pointer-events: none;
  position: absolute;
  left: 1rem;
  bottom: 1rem;
  padding: 0.7rem 1.6rem;
  border-radius: 99px;
  color: #fff;
  background: linear-gradient(140deg, #33415599, #0f172acc);
  border: 1px solid #ffffff45;
  box-shadow:
    0 1rem 2rem -0.8rem #0008,
    inset 0 1px 0 #ffffff55;
  backdrop-filter: blur(14px) saturate(1.6);
  translate: calc(var(--x) * 16px) calc(var(--y) * 10px);
}
@media (max-width: 1023px) {
  .name {
    backdrop-filter: none;
    background: linear-gradient(140deg, #334155d9, #0f172aeb);
  }
}
@container (max-width: 26rem) {
  .launch {
    right: 0.75rem;
    bottom: 0.75rem;
  }
  .name {
    left: 0.75rem;
    bottom: 0.75rem;
    padding: 0.45rem 1.15rem;
    font-size: 0.8125rem;
    line-height: 1.3;
  }
}
</style>
