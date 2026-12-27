<script setup lang="ts">
// One person, drawn inside an SVG around 0,0: 21 wide, from -16 to 13.
const props = defineProps<{ seed: number }>()
const one = computed(() => personOf(props.seed))
</script>

<template>
  <g class="who" :style="{ '--skin': one.skin, '--hair': one.hair }">
    <path v-if="one.back" :d="one.back" class="hair" /><path
      d="M-10.5 13q0-10 10.5-10t10.5 10Z"
      :class="`shirt s${one.shirt}`"
    />
    <path d="M-2.2 1h4.4v3.4a2.2 2.2 0 0 1-4.4 0Z" class="skin" /><ellipse cy="-4.4" rx="5.6" ry="6.4" class="skin" />
    <path
      v-if="one.beard"
      d="M-5.5-3.6q1.2 1.9 3.2 1.7q2.3-.9 4.6 0q2 .2 3.2-1.7q.2 5.7-5.5 5.9t-5.5-5.9Z"
      class="hair"
    /><path v-if="one.top" :d="one.top" class="hair" /> <circle cx="-2" cy="-4.3" r="0.75" class="eye" /><circle
      cx="2"
      cy="-4.3"
      r="0.75"
      class="eye"
    /><path
      v-if="one.glasses"
      d="M-3.7-4.3a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M.5-4.3a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0M-.5-4.5h1"
      class="line"
    /><path d="M-1.7-.9q1.7 1.5 3.4 0" class="line" :class="one.beard && 'pale'" />
  </g>
</template>

<style scoped>
.shirt {
  fill: var(--person);
}
.s1 {
  fill: color-mix(in oklab, var(--person) 82%, #7a2e00);
}
.s2 {
  fill: color-mix(in oklab, var(--person) 78%, #fff);
}
.skin {
  fill: var(--skin);
}
.hair {
  fill: var(--hair);
}
.eye {
  fill: #1c1512;
}
.line {
  fill: none;
  stroke: #1c1512b0;
  stroke-width: 0.8;
  stroke-linecap: round;
}
.pale {
  stroke: #fff;
}
</style>
