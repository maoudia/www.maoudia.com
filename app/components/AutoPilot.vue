<script setup lang="ts">
// Fusion: a delivery that moves by itself. One change after the other goes round the head, from the ticket to the release.
const { t } = useSite()
const { still } = useLook()
const icons = [
  'i-lucide-ticket',
  'i-lucide-file-text',
  'i-lucide-code-xml',
  'i-lucide-flask-conical',
  'i-lucide-scan-search',
  'i-lucide-rocket',
]
/** Three steps on each side: the head stays free. */
const place = (i: number) => {
  const angle = ([145, 180, 215, 325, 0, 35][i]! * Math.PI) / 180
  return { left: `${50 + 47 * Math.cos(angle)}%`, top: `${50 + 47 * Math.sin(angle)}%` }
}
/** Six steps, then two beats to enjoy the release. */
const beat = ref(0)
const shipped = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (still()) {
    beat.value = icons.length
    shipped.value = 1
    return
  }
  timer = setInterval(() => {
    if (document.hidden) return
    beat.value = (beat.value + 1) % (icons.length + 3)
    if (beat.value === icons.length) shipped.value++
  }, 800)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="auto" aria-hidden="true">
    <svg viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="97" class="ticks" />
      <circle cx="100" cy="100" r="90" class="arc" />
      <circle cx="100" cy="100" r="84" class="arc back" />
      <circle
        cx="100"
        cy="100"
        r="97"
        class="run"
        pathLength="100"
        :style="{ strokeDashoffset: 100 - Math.min(1, beat / icons.length) * 100 }"
      />
    </svg>
    <i v-if="shipped" :key="shipped" class="wave" />
    <div class="orbit">
      <span
        v-for="(icon, i) in icons"
        :key="icon"
        class="step"
        :class="beat > i ? 'done' : beat === i && 'now'"
        :style="place(i)"
        ><UIcon :name="beat > i ? 'i-lucide-check' : icon" /><b>{{ t.avatar.steps[i] }}</b></span
      >
    </div>
  </div>
</template>

<style scoped>
.auto {
  position: absolute;
  inset: 0;
  container-type: size;
  pointer-events: none;
  color: #0f172a;
  font-size: 0.8125rem;
  animation: in 0.5s both;
}
@keyframes in {
  from {
    opacity: 0;
  }
}
svg,
.orbit {
  position: absolute;
  left: 50%;
  top: 46%;
  width: min(92cqw, 84cqh);
  aspect-ratio: 1;
  translate: -50% -50%;
  overflow: visible;
}
circle {
  fill: none;
  transform-origin: center;
}
.ticks {
  stroke: #ffffff70;
  stroke-width: 3;
  stroke-dasharray: 0.7 4.38;
  animation: turn 50s linear infinite;
}
.arc {
  stroke: #ffffffb0;
  stroke-width: 1;
  stroke-dasharray: 90 40 20 160;
  animation: turn 14s linear infinite;
}
.back {
  stroke: #ffc79b;
  stroke-dasharray: 40 120 110 50;
  animation-direction: reverse;
  animation-duration: 11s;
}
.run {
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 100;
  rotate: 145deg;
  transition: stroke-dashoffset 0.8s linear;
  filter: drop-shadow(0 0 3px #93c5fd);
}
@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
.step {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem 0.4rem 0.55rem;
  border-radius: 99px;
  translate: -50% -50%;
  white-space: nowrap;
  background: #dbeafed9;
  box-shadow:
    0 0.6rem 1.4rem -0.6rem #0f172a90,
    inset 0 1px 0 #fff;
  transition:
    background 0.3s,
    scale 0.45s cubic-bezier(0.2, 1.7, 0.4, 1);
}
.step :deep(.iconify) {
  font-size: 1.05rem;
  color: #1d4ed8;
}
.step b {
  font-weight: 620;
}
.now {
  scale: 1.14;
  background: #fff;
  box-shadow:
    0 0 0 4px #ffffff50,
    0 0 2rem #93c5fd;
}
.done {
  background: #fff;
}
.done :deep(.iconify) {
  color: #15803d;
}
.wave {
  position: absolute;
  left: 50%;
  top: 46%;
  width: min(60cqw, 55cqh);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2px solid #fff;
  translate: -50% -50%;
  animation: wave 1.3s ease-out both;
}
@keyframes wave {
  from {
    scale: 0.6;
    opacity: 0.9;
  }
  to {
    scale: 1.7;
    opacity: 0;
  }
}
@container (max-width: 26rem) {
  .step {
    padding: 0.5rem;
  }
  .step b {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .auto,
  .wave,
  .ticks,
  .arc {
    animation: none;
  }
  .wave {
    display: none;
  }
}
</style>
