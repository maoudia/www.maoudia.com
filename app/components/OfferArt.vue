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
    <!-- An agent reaches three systems through one gate that a person holds. -->
    <template v-else-if="kind === 'mcp'">
      <g v-for="n in 3" :key="n">
        <path :d="`M60 75H150C200 75 190 ${n * 45 - 15} 262 ${n * 45 - 15}`" class="wire" /><path :d="`M60 75H150C200 75 190 ${n * 45 - 15} 262 ${n * 45 - 15}`" class="pulse" pathLength="1" :style="{ '--i': n }" />
        <rect x="262" :y="n * 45 - 31" width="38" height="32" rx="8" class="soft" />
      </g>
      <circle cx="44" cy="75" r="20" class="a" /><rect x="132" y="49" width="28" height="52" rx="9" class="b" />
    </template>
    <!-- Layers of a system, and the path one request takes through them. -->
    <template v-else-if="kind === 'lead'">
      <g v-for="n in 3" :key="n"><rect v-for="m in 5 - n" :key="m" :x="24 + (m - 1) * (276 / (5 - n))" :y="n * 45 - 33" :width="276 / (5 - n) - 8" height="32" rx="8" :class="[n * 2 - 1, 4, 3][n - 1] === m ? 'a' : 'soft'" /></g>
      <path d="M56 28C56 60 254 45 254 73S230 100 230 118" class="route" pathLength="1" /><circle cx="230" cy="118" r="8" class="b" />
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
.wire { fill: none; stroke: var(--ui-bg-accented); stroke-width: 4; }
.pulse { fill: none; stroke: var(--agent); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 0.12 1; stroke-dashoffset: -0.6; }
.route { fill: none; stroke: var(--person); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; }
.scan { mix-blend-mode: multiply; transform: translateY(42px); }
:global(.dark .scan) { mix-blend-mode: screen; }
@media (prefers-reduced-motion: no-preference) {
  .scan { animation: scan 5s ease-in-out infinite alternate; }
  .tick { animation: draw 5s calc(var(--i) * 0.35s) infinite both; }
  .walk, .route { animation: draw 5s infinite both; }
  .pulse { animation: flow 3s calc(var(--i) * 1s) linear infinite both; }
  @keyframes flow { from { stroke-dashoffset: 0.12; } to { stroke-dashoffset: -1; } }
  @keyframes scan { from { transform: translateY(0); } to { transform: translateY(106px); } }
  @keyframes draw { 0% { stroke-dashoffset: 1; } 25%, 100% { stroke-dashoffset: 0; } }
}
</style>
