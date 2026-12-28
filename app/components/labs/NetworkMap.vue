<script setup lang="ts">
// The machines and their links. A machine the transaction reached says yes, or no when somebody changed the amount.
const props = defineProps<{ network: ReturnType<typeof createNetwork>; reached: Set<number>; cheated: boolean }>()
const { lang } = useSite()
const texts = computed(() => labs[lang.value].chain)
const links = props.network.flatMap((one, i) =>
  one.near
    .filter((j) => j > i)
    .map((j) => ({ i, j, d: `M${one.x} ${one.y}L${props.network[j]!.x} ${props.network[j]!.y}` })),
)
const mark = ({ x, y }: { x: number; y: number }) =>
  props.cheated ? `M${x - 3.6} ${y - 3.6}l7.2 7.2m0-7.2l-7.2 7.2` : `M${x - 4.5} ${y}l3.2 3.4 5.8-6.6`
</script>

<template>
  <svg viewBox="0 0 600 340" class="w-full" role="img" :aria-label="texts.map" :class="cheated && 'cheat'">
    <path
      v-for="one in links"
      :key="one.d"
      :d="one.d"
      class="link"
      :class="reached.has(one.i) && reached.has(one.j) && 'got'"
    />
    <g v-for="(one, i) in network" :key="i" :class="reached.has(i) && 'got'">
      <circle :cx="one.x" :cy="one.y" :r="i ? 11 : 15" class="dot" />
      <path v-if="reached.has(i)" :d="mark(one)" class="mark" />
    </g>
  </svg>
</template>

<style scoped>
.link {
  stroke: var(--ui-border-accented);
  stroke-width: 2;
  transition: stroke 0.3s;
}
.link.got {
  stroke: var(--ui-success);
  stroke-width: 3;
}
.dot {
  fill: var(--ui-bg);
  stroke: var(--ui-text-muted);
  stroke-width: 2.5;
  transition:
    fill 0.3s,
    stroke 0.3s;
}
.got .dot {
  fill: var(--ui-color-success-700);
  stroke: var(--ui-color-success-700);
}
.cheat .link.got {
  stroke: var(--ui-error);
}
.cheat .got .dot {
  fill: var(--ui-color-error-600);
  stroke: var(--ui-color-error-600);
}
.mark {
  fill: none;
  stroke: #fff;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
