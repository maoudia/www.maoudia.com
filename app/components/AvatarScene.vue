<script setup lang="ts">
// The character looks at the pointer, and reacts in the second game. Without WebGL, a picture of it stays.
import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, type Texture } from 'three'

const props = defineProps<{ reaction?: { good: boolean, n: number } }>()
const { look, still } = useLook()
const { t } = useSite()
const canvas = useTemplateRef('canvas'), gold = ref(false), ready = ref(false)
let cleanup = () => {}

onMounted(() => {
  const el = canvas.value!, box = el.parentElement!, renderer = createRenderer(el)
  if (!renderer) return
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 0.1, 50), avatar = createAvatar()
  const key = new DirectionalLight('white', 2.2), sky = new HemisphereLight('white', '#d8a48a', 0.9)
  scene.add(avatar.body, key, sky); avatar.body.position.y = 0.72
  let light: Texture | undefined, frame = 0, visible = false, before = 0, x = 0, y = 0
  function dress() { light?.dispose(); light = skyLight(renderer!); scene.environment = light; key.position.copy(sunDirection().multiplyScalar(8)).setZ(7); wake() }
  function layout() {
    renderer!.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer!.setSize(box.clientWidth, box.clientHeight, false)
    camera.aspect = box.clientWidth / box.clientHeight; const far = Math.max(9.5, 6.8 / camera.aspect)
    // The bust always stands on the lower edge.
    camera.position.set(0, far * Math.tan(camera.fov * Math.PI / 360) - 2.2, far); camera.updateProjectionMatrix(); wake()
  }
  function tick(now: number) {
    const quiet = still(), dt = Math.min(0.05, (now - before) / 1000); before = now
    avatar.move(dt, now / 1000, quiet ? 0 : x, quiet ? 0 : y, quiet)
    renderer!.render(scene, camera); ready.value = true
    frame = visible && !document.hidden && !quiet ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
  const follow = (event: PointerEvent) => { const at = box.getBoundingClientRect(); x = Math.max(-1, Math.min(1, (event.clientX - at.x - at.width / 2) / innerWidth * 1.8)); y = Math.max(-1, Math.min(1, (event.clientY - at.y - at.height * 0.4) / innerHeight * 1.5)) }
  addEventListener('pointermove', follow, { passive: true }); document.addEventListener('visibilitychange', wake)
  const size = new ResizeObserver(layout); size.observe(box)
  const seen = new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; if (visible) wake() }); seen.observe(box)
  let waiting = 0
  const stops = [
    watch(look, () => { waiting ||= requestAnimationFrame(() => { waiting = 0; dress() }) }),
    watch(gold, (value) => { avatar.gild(value); wake() }),
    watch(() => props.reaction?.n, () => { if (props.reaction) { avatar.react(props.reaction.good); wake() } }),
  ]
  dress()
  cleanup = () => { stops.forEach((stop) => stop()); size.disconnect(); seen.disconnect(); cancelAnimationFrame(frame); cancelAnimationFrame(waiting); removeEventListener('pointermove', follow); document.removeEventListener('visibilitychange', wake); avatar.destroy(); light?.dispose(); renderer.dispose() }
})
onBeforeUnmount(() => cleanup())
</script>

<template>
  <div class="avatar relative">
    <img v-if="!ready" src="/images/avatar-3d.webp" :alt="t.avatar.alt" width="800" height="900" loading="lazy" class="absolute inset-0 h-full w-full object-contain">
    <canvas ref="canvas" class="absolute inset-0 h-full w-full" :role="ready ? 'img' : undefined" :aria-label="ready ? t.avatar.alt : undefined" :aria-hidden="!ready" />
    <UButton v-if="ready && !reaction" :label="gold ? t.avatar.color : t.avatar.gold" :icon="gold ? 'i-lucide-palette' : 'i-lucide-sparkles'" size="sm" color="neutral" variant="outline" class="absolute bottom-3 left-1/2 -translate-x-1/2" @click="gold = !gold" />
  </div>
</template>
