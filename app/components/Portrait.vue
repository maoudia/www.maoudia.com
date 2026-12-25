<script setup lang="ts">
// The real photo, cut out in front of the rings. Only the layers move with the pointer: the face is never redrawn.
const { still } = useLook()
const { t } = useSite()
function tilt(event: PointerEvent) {
  const box = event.currentTarget as HTMLElement, at = box.getBoundingClientRect()
  if (still() || event.pointerType === 'touch') return
  box.style.setProperty('--x', `${(event.clientX - at.x) / at.width - 0.5}`)
  box.style.setProperty('--y', `${(event.clientY - at.y) / at.height - 0.5}`)
}
function rest(event: PointerEvent) { const { style } = event.currentTarget as HTMLElement; style.removeProperty('--x'); style.removeProperty('--y') }
</script>

<template>
  <figure class="portrait" @pointermove="tilt" @pointerleave="rest">
    <div class="stage">
      <i class="disc" aria-hidden="true" /><i class="ring" aria-hidden="true" />
      <img src="/images/moncef.webp" :alt="t.avatar.alt" width="400" height="400" loading="lazy">
    </div>
  </figure>
</template>

<style scoped>
.portrait { --x: 0; --y: 0; display: flex; align-items: flex-end; justify-content: center; perspective: 800px; }
.stage { position: relative; width: min(100%, 25rem); aspect-ratio: 1; transform-style: preserve-3d; transform: rotateY(calc(var(--x) * 10deg)) rotateX(calc(var(--y) * -8deg)); transition: transform 0.25s ease-out; }
.disc, .ring { position: absolute; border-radius: 50%; }
.disc { inset: 14% 12% 6%; background: linear-gradient(150deg, color-mix(in oklab, var(--person) 70%, white), var(--person)); transform: translate3d(calc(var(--x) * -14px), calc(var(--y) * -10px), -40px); }
.ring { inset: 6% 4% -2%; border: 2px solid color-mix(in oklab, var(--person) 45%, transparent); transform: translate3d(calc(var(--x) * -26px), calc(var(--y) * -18px), -70px); }
img { position: absolute; inset: 0; width: 100%; height: 100%; transform: translate3d(calc(var(--x) * 10px), 0, 30px); filter: drop-shadow(0 12px 22px rgb(0 0 0 / 0.28)); }
</style>
