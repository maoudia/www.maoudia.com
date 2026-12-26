<script setup lang="ts">
// Forms a team can take, drawn with the two colours of the site: orange is a person, blue is an agent. Each links to who described it.
const { t } = useSite()
const d = computed(() => t.value.strengths.shapes)
const ring = (count: number, radius: number, turn = 0) => Array.from({ length: count }, (_, i) => { const angle = (i / count + turn) * 2 * Math.PI; return { x: 110 + Math.cos(angle) * radius * 1.35, y: 62 + Math.sin(angle) * radius } })
/** Where people and agents stand in each drawing. */
const arts: Record<string, { people: { x: number, y: number }[], agents: { x: number, y: number }[] }> = {
  pizza: { people: ring(7, 40), agents: ring(3, 13, 0.08) },
  sandwich: { people: [{ x: 26, y: 62 }, { x: 194, y: 62 }], agents: [62, 94, 126, 158].flatMap((x, i) => (i % 2 ? [40, 84] : [62]).map((y) => ({ x, y }))) },
  mob: { people: ring(6, 42, 0.04), agents: [{ x: 110, y: 62 }] },
}
</script>

<template>
  <div>
    <h3 class="display text-2xl sm:text-3xl">{{ d.title }}</h3>
    <p class="mt-3 max-w-2xl text-toned">{{ d.text }}</p>
    <ul class="mt-7 grid gap-5 lg:grid-cols-3">
      <li v-for="one in d.list" :key="one.art" class="pane r-pane flex flex-col p-5 sm:p-6">
        <svg viewBox="0 0 220 124" class="h-32 w-full" role="img" :aria-label="`${arts[one.art]!.people.length} ${d.people}, ${arts[one.art]!.agents.length} ${d.agents}`">
          <template v-if="one.art === 'pizza'"><circle v-for="x in [80, 140]" :key="x" :cx="x" cy="62" r="30" class="table" /></template>
          <ellipse v-else-if="one.art === 'mob'" cx="110" cy="62" rx="38" ry="24" class="table" />
          <path v-else d="M26 62H194" class="wire" />
          <g v-for="(agent, i) in arts[one.art]!.agents" :key="`a${i}`" class="agent" :style="{ '--i': i }"><rect :x="agent.x - 9" :y="agent.y - 9" width="18" height="18" rx="6" /></g>
          <g v-for="(person, i) in arts[one.art]!.people" :key="`p${i}`" class="person" :style="{ '--i': i }"><circle :cx="person.x" :cy="person.y - 5" r="6" /><path :d="`M${person.x - 10} ${person.y + 12}q0-11 10-11t10 11Z`" /></g>
        </svg>
        <p class="mt-4 text-sm text-muted">{{ one.by }}</p>
        <h4 class="display mt-0.5 text-xl">{{ one.name }}</h4>
        <p class="mt-2 flex-1 text-toned">{{ one.text }}</p>
        <ULink :to="one.to" target="_blank" class="mt-4 font-medium text-primary underline underline-offset-4" :aria-label="`${d.source}: ${one.name}`">{{ d.source }}</ULink>
      </li>
    </ul>
    <div class="mt-7 flex flex-wrap items-center gap-2">
      <p class="mr-2 font-semibold text-highlighted">{{ d.craftTitle }}</p>
      <UBadge v-for="one in d.craft" :key="one" :label="one" icon="i-lucide-check" color="neutral" variant="outline" size="lg" class="rounded-full" />
    </div>
  </div>
</template>

<style scoped>
.person { fill: var(--person); } .agent { fill: var(--agent); }
.table { fill: color-mix(in oklab, var(--person) 14%, transparent); stroke: color-mix(in oklab, var(--person) 40%, transparent); stroke-dasharray: 3 4; }
.wire { stroke: color-mix(in oklab, var(--agent) 45%, transparent); stroke-width: 2; stroke-dasharray: 4 6; }
@media (prefers-reduced-motion: no-preference) {
  .agent { transform-box: fill-box; transform-origin: center; animation: beat 2.6s calc(var(--i) * -0.4s) ease-in-out infinite; } .wire { animation: run 1.2s linear infinite; }
  @keyframes beat { 50% { transform: translateY(-3px) scale(1.08); } } @keyframes run { to { stroke-dashoffset: -10; } }
}
</style>
