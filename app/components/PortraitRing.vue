<script setup lang="ts">
// The portrait inside the ring of the fusion: ticks, two arcs that turn, and a loop that closes. The photo itself never changes.
const props = withDefaults(defineProps<{ filled?: number; seen?: boolean }>(), { filled: 100, seen: true })
</script>

<template>
  <div class="halo">
    <div class="photo" :class="props.seen && 'seen'"><img src="/images/moncef-bust.webp" alt="" /></div>
    <svg viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="196" class="ticks" />
      <circle cx="200" cy="200" r="184" class="arc" />
      <circle cx="200" cy="200" r="172" class="arc back" />
      <circle
        cx="200"
        cy="200"
        r="196"
        class="loop"
        pathLength="100"
        :style="{ strokeDashoffset: 100 - props.filled }"
      />
    </svg>
    <slot />
  </div>
</template>

<style scoped>
.halo {
  aspect-ratio: 1;
}
.photo {
  position: absolute;
  inset: 5%;
  overflow: hidden;
  border-radius: 50%;
  opacity: 0;
  scale: 0.96;
  transition:
    opacity 0.7s,
    scale 0.7s;
}
.photo.seen {
  opacity: 1;
  scale: 1;
}
.photo img {
  position: absolute;
  bottom: 0;
  left: 50%;
  height: 92%;
  max-width: none;
  translate: -50% 0;
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
circle {
  fill: none;
  transform-origin: center;
}
.ticks {
  stroke: #8cc4ff70;
  stroke-width: 6;
  stroke-dasharray: 1 9.26;
  animation: turn 60s linear infinite;
}
.arc {
  stroke: #4d9bff80;
  stroke-width: 1.5;
  stroke-dasharray: 180 60 40 300;
  animation: turn 18s linear infinite;
}
.back {
  stroke: #ff8a3d90;
  stroke-dasharray: 90 240 210 80;
  animation-direction: reverse;
  animation-duration: 13s;
}
.loop {
  stroke: #ff8a3d;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 100;
  rotate: -90deg;
  filter: drop-shadow(0 0 6px #ff8a3d);
}
@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ticks,
  .arc {
    animation: none;
  }
  .photo {
    transition: none;
  }
}
</style>
