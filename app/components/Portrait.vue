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
let view: Awaited<ReturnType<(typeof import('~/scenes/portrait-view'))['createPortraitView']>>
let gone = false

const GESTURES = ['pointerdown', 'keydown', 'scroll'] as const
const firstGesture = () =>
  new Promise<void>((done) => {
    const heard = () => {
      GESTURES.forEach((name) => removeEventListener(name, heard))
      done()
    }
    GESTURES.forEach((name) => addEventListener(name, heard, { passive: true }))
  })

onMounted(async () => {
  await new Promise<void>((done) => onNuxtReady(() => done()))
  // On a phone the 3D waits for a first gesture: it costs a slow processor seconds, and data, for a reader who may never move.
  if (matchMedia('(pointer: coarse)').matches) await firstGesture()
  if (gone) return
  const { createPortraitView } = await import('~/scenes/portrait-view')
  if (gone || !canvas.value) return
  view = await createPortraitView(canvas.value, () => ({
    level: level.value,
    energy: look.value.energy,
    quiet: still(),
  }))
  if (gone) view?.destroy()
})
watch([look, level], () => view?.wake())
onBeforeUnmount(() => {
  gone = true
  view?.destroy()
})
</script>

<template>
  <figure class="portrait relative" :class="level">
    <div class="tile" aria-hidden="true"><i class="plate one" /><i class="plate two" /><i class="agent-half" /></div>
    <div class="who">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full" aria-hidden="true" />
      <img
        src="/images/moncef-bust.webp"
        srcset="/images/moncef-bust-640.webp 640w, /images/moncef-bust.webp 1153w"
        sizes="(max-width: 639px) 83vw, 36rem"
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
