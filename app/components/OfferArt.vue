<script setup lang="ts">
defineProps<{ kind: string }>()
</script>

<template>
  <svg viewBox="0 0 320 150" class="block w-full" aria-hidden="true">
    <template v-if="kind === 'audit'">
      <g v-for="n in 6" :key="n"><rect :x="[24, 44, 44, 64, 44, 24][n - 1]" :y="n * 21 - 2" :width="[120, 190, 150, 170, 96, 60][n - 1]" height="9" rx="4.5" :class="n === 3 ? 'b' : 'soft'" /></g>
      <g class="scan"><rect x="8" y="8" width="304" height="26" rx="8" fill="var(--agent-soft)" /><rect x="8" y="33" width="304" height="2.5" class="a" /></g>
    </template>
    <template v-else-if="kind === 'setup'">
      <g v-for="n in 4" :key="n" :transform="`translate(24 ${n * 32 - 22})`">
        <rect width="22" height="22" rx="6" :class="n === 4 ? 'b' : 'a'" /><path d="m6 11 4 4 7-8" class="tick" pathLength="1" :style="{ '--i': n }" />
        <rect x="38" y="6" :width="[180, 130, 160, 200][n - 1]" height="9" rx="4.5" class="soft" />
      </g>
    </template>
    <template v-else>
      <path d="M36 112C90 20 130 20 160 75s80 55 124-40" class="path" /><path d="M36 112C90 20 130 20 160 75s80 55 124-40" class="path walk" pathLength="1" />
      <circle cx="36" cy="112" r="11" class="a" /><circle cx="160" cy="75" r="11" class="a" /><circle cx="284" cy="35" r="15" class="b" />
    </template>
  </svg>
</template>

<style scoped>
.a { fill: var(--agent); } .b { fill: var(--person); } .soft { fill: var(--ui-bg-accented); }
.tick { fill: none; stroke: white; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; }
.path { fill: none; stroke: var(--ui-bg-accented); stroke-width: 6; stroke-linecap: round; }
.walk { stroke: var(--agent); stroke-dasharray: 1; }
.scan { mix-blend-mode: multiply; transform: translateY(42px); }
:global(.dark .scan) { mix-blend-mode: screen; }
@media (prefers-reduced-motion: no-preference) {
  .scan { animation: scan 5s ease-in-out infinite alternate; }
  .tick { animation: draw 5s calc(var(--i) * 0.35s) infinite both; }
  .walk { animation: draw 5s infinite both; }
  @keyframes scan { from { transform: translateY(0); } to { transform: translateY(106px); } }
  @keyframes draw { 0% { stroke-dashoffset: 1; } 25%, 100% { stroke-dashoffset: 0; } }
}
</style>
