<script setup lang="ts">
// Fusion pushed to its end: the agents deliver alone. One change after the other goes round the head, from the ticket to the release.
const { t } = useSite()
const { still } = useLook()
const icons = ['i-lucide-ticket', 'i-lucide-file-text', 'i-lucide-code-xml', 'i-lucide-flask-conical', 'i-lucide-scan-search', 'i-lucide-rocket']
/** Where each step is on the line. */
const AT = [0, 0.11, 0.2, 0.8, 0.89, 1]
/** Six steps, then two beats to enjoy the release. */
const beat = ref(0), shipped = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (still()) { beat.value = icons.length; shipped.value = 1; return }
  timer = setInterval(() => { if (document.hidden) return; beat.value = (beat.value + 1) % (icons.length + 3); if (beat.value === icons.length) shipped.value++ }, 800)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="auto" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M12 58V30Q12 7 50 7T88 30V58" pathLength="1" /><path class="run" d="M12 58V30Q12 7 50 7T88 30V58" pathLength="1" :style="{ strokeDashoffset: 1 - (AT[beat] ?? 1) }" /></svg>
    <i v-if="shipped" :key="shipped" class="wave" />
    <span v-for="(icon, i) in icons" :key="icon" class="step" :class="[`s${i}`, beat > i ? 'done' : beat === i && 'now']"><UIcon :name="beat > i ? 'i-lucide-check' : icon" /><b>{{ t.avatar.steps[i] }}</b></span>
    <span class="count" :class="beat >= icons.length && 'live'"><b>{{ t.avatar.shipped }} {{ Math.max(1, beat < icons.length ? shipped + 1 : shipped) }}</b>{{ t.avatar.alone }}</span>
  </div>
</template>

<style scoped>
.auto { position: absolute; inset: 0; container-type: inline-size; pointer-events: none; color: #0f172a; font-size: 0.8125rem; animation: in 0.5s both; }
@keyframes in { from { opacity: 0; } }
svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
path { fill: none; stroke: #ffffff45; stroke-width: 0.5; }
.run { stroke: #fff; stroke-width: 0.8; stroke-dasharray: 1; transition: stroke-dashoffset 0.8s linear; filter: drop-shadow(0 0 1px #93c5fd); }
.step { position: absolute; display: flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.8rem 0.4rem 0.55rem; border-radius: 99px; translate: -50% -50%; white-space: nowrap; background: #dbeafed9; box-shadow: 0 0.6rem 1.4rem -0.6rem #0f172a90, inset 0 1px 0 #fff; transition: background 0.3s, scale 0.45s cubic-bezier(0.2, 1.7, 0.4, 1); }
.step :deep(.iconify) { font-size: 1.05rem; color: #1d4ed8; }
.step b { font-weight: 620; }
.now { scale: 1.14; background: #fff; box-shadow: 0 0 0 4px #ffffff50, 0 0 2rem #93c5fd; }
.done { background: #fff; }
.done :deep(.iconify) { color: #15803d; }
.s0 { left: 13%; top: 58%; } .s1 { left: 13%; top: 42%; } .s2 { left: 15%; top: 26%; }
.s3 { left: 85%; top: 26%; } .s4 { left: 87%; top: 42%; } .s5 { left: 87%; top: 58%; }
.count { position: absolute; right: 1rem; bottom: 1rem; padding: 0.55rem 1.2rem; border-radius: 99px; line-height: 1.3; background: #ffffffe6; transition: background 0.3s, scale 0.45s cubic-bezier(0.2, 1.7, 0.4, 1); }
.count b { display: block; font-weight: 680; }
.live { scale: 1.07; background: #bbf7d0; }
.wave { position: absolute; left: 50%; top: 40%; width: 30%; aspect-ratio: 1; border-radius: 50%; border: 2px solid #fff; translate: -50% -50%; animation: wave 1.3s ease-out both; }
@keyframes wave { from { scale: 0.4; opacity: 0.9; } to { scale: 3; opacity: 0; } }
@container (max-width: 26rem) { .step { padding: 0.5rem; } .step b { display: none; } .count { right: 50%; translate: 50% 0; text-align: center; } .s0, .s1, .s2 { left: 12%; } .s3, .s4, .s5 { left: 88%; } .s0, .s5 { top: 53%; } .s1, .s4 { top: 39%; } .s2, .s3 { top: 25%; } }
@media (prefers-reduced-motion: reduce) { .auto, .wave { animation: none; } .wave { display: none; } }
</style>
