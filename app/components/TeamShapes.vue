<script setup lang="ts">
// Teams people already know, and what may change in them for each way of working. People keep their place: only the place of agents moves. No model wins.
const { t } = useSite()
const texts = computed(() => t.value.strengths.shapes)
const level = useLevel()
type Spot = { x: number; y: number }
const ring = (count: number, radius: number, turn = 0): Spot[] =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count + turn) * 2 * Math.PI
    return { x: 110 + Math.cos(angle) * radius * 1.45, y: 62 + Math.sin(angle) * radius }
  })
const row = (xs: number[], y: number): Spot[] => xs.map((x) => ({ x, y }))
/** Where people stand, then where agents stand when a person has one, and when they work together. */
const arts: Record<string, { people: Spot[]; boosted: Spot[]; fusion: Spot[] }> = {
  scrum: {
    people: row([26, 60, 94, 128, 162, 196], 88),
    boosted: row([26, 60, 94, 128, 162, 196], 48),
    fusion: [...row([43, 77, 111, 145, 179], 50), ...row([60, 94, 128, 162], 22)],
  },
  squad: { people: ring(5, 42, 0.05), boosted: ring(5, 17, 0.05), fusion: ring(6, 19) },
  platform: {
    people: row([60, 94, 128, 162], 58),
    boosted: row([77, 111, 145], 96),
    fusion: row([26, 60, 94, 128, 162, 196], 98),
  },
  cell: {
    people: [
      { x: 28, y: 62 },
      { x: 170, y: 40 },
      { x: 196, y: 84 },
    ],
    boosted: [{ x: 148, y: 62 }],
    fusion: [...row([64, 98, 132], 42), ...row([64, 98, 132], 84)],
  },
}
const first = useCrowd(() => level.value)
const agents = (art: string) => (level.value === 'hand' ? [] : arts[art]![level.value])
</script>

<template>
  <div>
    <h3 class="display text-2xl sm:text-3xl">{{ texts.title }}</h3>
    <p class="mt-3 max-w-3xl text-toned">{{ texts.text }}</p>
    <EraSwitch class="mt-6" />
    <ul class="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
      <li v-for="(one, at) in texts.list" :key="one.art" class="pane r-pane flex flex-col p-5 sm:p-6">
        <svg
          viewBox="0 0 220 124"
          class="h-32 w-full"
          role="img"
          :aria-label="`${arts[one.art]!.people.length} ${texts.people}, ${agents(one.art).length} ${texts.agents}`"
        >
          <path v-if="one.art === 'scrum'" d="M14 106H208" class="wire" />
          <ellipse v-else-if="one.art === 'squad'" cx="110" cy="62" rx="34" ry="24" class="table" />
          <path v-else-if="one.art === 'platform'" d="M20 22H64M78 22H142M156 22H200" class="roads" />
          <path v-else d="M28 62H190" class="wire" />
          <TransitionGroup name="join">
            <g v-for="(agent, i) in agents(one.art)" :key="`a${i}`" :transform="`translate(${agent.x} ${agent.y})`">
              <image
                class="agent"
                :href="agentFace(first + i)"
                x="-14"
                y="-14.5"
                width="28"
                height="31.4"
                :style="{ '--i': i }"
              />
            </g>
          </TransitionGroup>
          <g
            v-for="(person, i) in arts[one.art]!.people"
            :key="`p${i}`"
            :transform="`translate(${person.x} ${person.y})`"
          >
            <PersonFace :seed="first + at * 7 + i" />
          </g>
        </svg>
        <h4 class="display mt-4 text-xl">{{ one.name }}</h4>
        <p class="mt-2 text-toned">{{ one[level] }}</p>
      </li>
    </ul>
    <p class="display mt-9 text-xl">{{ texts.dependsTitle }}</p>
    <ul class="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
      <li v-for="one in texts.depends" :key="one.name">
        <p class="flex items-center gap-2 font-semibold text-highlighted">
          <UIcon :name="one.icon" class="size-5 shrink-0 text-(--person)" />{{ one.name }}
        </p>
        <p class="mt-1 text-sm text-toned">{{ one.text }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.agent {
  animation: float 3.4s calc(var(--i) * -0.7s) ease-in-out infinite;
}
@keyframes float {
  50% {
    transform: translateY(-1.6px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .agent {
    animation: none;
  }
}
.table {
  fill: color-mix(in oklab, var(--person) 14%, transparent);
  stroke: color-mix(in oklab, var(--person) 40%, transparent);
  stroke-dasharray: 3 4;
}
.wire,
.roads {
  fill: none;
  stroke: color-mix(in oklab, var(--ui-text-muted) 45%, transparent);
  stroke-width: 2;
  stroke-dasharray: 4 6;
}
.roads {
  stroke-width: 12;
  stroke-linecap: round;
  stroke-dasharray: none;
  opacity: 0.45;
}
.join-enter-active {
  transition: opacity 0.4s;
}
.join-leave-active {
  transition: opacity 0.15s;
}
.join-enter-from {
  opacity: 0;
}
.join-leave-to {
  opacity: 0;
}
</style>
