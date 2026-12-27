<script setup lang="ts">
// A story told by messages between a few actors: a parcel of information travels, the facts change, and each step says why.
const props = defineProps<{ story: Story }>()
const { lang } = useSite()
const { still } = useLook()
const d = computed(() => labs[lang.value])
const at = ref(0)
const step = ref(0)
const playing = ref(false)
const arrived = ref(true)
const one = computed(() => props.story.cases[at.value]!)
const last = computed(() => step.value === one.value.steps.length - 1)
const facts = computed(() =>
  props.story.facts.map((fact, i) => {
    const change = one.value.steps.slice(0, step.value + 1).findLast((item) => item[5]?.[i])?.[5]?.[i]
    return { name: fact.name, value: change?.[0] ?? fact.start, tone: change?.[1] }
  }),
)
const x = (actor: number) => `${((actor + 0.5) / props.story.actors.length) * 100}%`
const icon = (tone?: Tone) =>
  tone === 'bad' ? 'i-lucide-x' : tone === 'ok' ? 'i-lucide-check' : 'i-lucide-arrow-right'
let timer: ReturnType<typeof setTimeout> | undefined
/** The parcel starts at the sender, then slides to the receiver. */
function show(i: number) {
  clearTimeout(timer)
  step.value = i
  arrived.value = still()
  if (!still())
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        arrived.value = true
      }),
    )
  if (playing.value) timer = setTimeout(() => (last.value ? (playing.value = false) : show(i + 1)), 2900)
}
function play() {
  if (playing.value) {
    playing.value = false
    clearTimeout(timer)
  } else {
    playing.value = true
    show(last.value ? 0 : step.value)
  }
}
function pick(i: number) {
  at.value = i
  playing.value = !still()
  show(0)
}
onMounted(() => pick(0))
onBeforeUnmount(() => clearTimeout(timer))
function jump(i: number) {
  playing.value = false
  show(i)
}
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-2" role="group">
      <UButton
        v-for="(item, i) in story.cases"
        :key="item.name"
        :label="item.name"
        :icon="item.icon"
        color="neutral"
        :variant="i === at ? 'solid' : 'outline'"
        size="sm"
        :aria-pressed="i === at"
        @click="pick(i)"
      />
    </div>

    <div class="track" aria-hidden="true">
      <span
        v-for="(actor, i) in story.actors"
        :key="actor.name"
        class="actor"
        :class="(one.steps[step]![0] === i || one.steps[step]![1] === i) && 'on'"
        :style="{ left: x(i) }"
        ><i><UIcon :name="actor.icon" /></i>{{ actor.name }}</span
      >
      <span
        :key="`${at}-${step}`"
        class="parcel"
        :class="[one.steps[step]![4], arrived && 'go']"
        :style="{ left: x(one.steps[step]![arrived ? 1 : 0]) }"
        ><UIcon :name="icon(one.steps[step]![4])"
      /></span>
    </div>

    <dl class="facts" :style="{ '--n': facts.length }">
      <div v-for="fact in facts" :key="fact.name" class="well" :class="fact.tone">
        <dt>{{ fact.name }}</dt>
        <dd>{{ fact.value }}</dd>
      </div>
    </dl>

    <ol class="mt-5 space-y-1" :aria-label="d.steps">
      <li v-for="(item, i) in one.steps" :key="item[2]">
        <button
          type="button"
          class="line"
          :class="[item[4], i < step && 'past', i === step && 'now']"
          :aria-current="i === step ? 'step' : undefined"
          @click="jump(i)"
        >
          <span class="dot"
            ><UIcon v-if="i <= step" :name="icon(item[4])" /><template v-else>{{ i + 1 }}</template></span
          >
          <span
            ><b>{{ item[2] }}</b
            ><span v-if="i === step" class="block text-sm text-toned">{{ item[3] }}</span></span
          >
        </button>
      </li>
    </ol>
    <UButton
      :label="playing ? d.pause : last ? d.again : d.play"
      :icon="playing ? 'i-lucide-pause' : last ? 'i-lucide-rotate-ccw' : 'i-lucide-play'"
      color="neutral"
      variant="ghost"
      class="mt-3 -ml-2"
      @click="play"
    />
  </div>
</template>

<style scoped>
.track {
  position: relative;
  height: 7.4rem;
  margin-top: 1.5rem;
}
.track::before {
  content: '';
  position: absolute;
  top: 1.7rem;
  left: 8%;
  right: 8%;
  border-top: 2px dashed var(--ui-border-accented);
}
.actor {
  position: absolute;
  top: 0;
  display: grid;
  justify-items: center;
  gap: 0.45rem;
  width: 6.5rem;
  translate: -50% 0;
  text-align: center;
  font-size: 0.8125rem;
  line-height: 1.2;
  font-weight: 570;
  color: var(--ui-text-toned);
}
.actor i {
  display: grid;
  place-items: center;
  width: 3.4rem;
  height: 3.4rem;
  border-radius: var(--tile-r);
  font-size: 1.5rem;
  color: var(--ui-text-toned);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
  transition:
    box-shadow 0.4s,
    color 0.4s;
}
.actor.on {
  color: var(--ui-text-highlighted);
}
.actor.on i {
  color: var(--ui-primary);
  box-shadow:
    inset 0 0 0 2px var(--agent),
    0 0.6rem 1.4rem -0.8rem var(--agent);
}
.parcel {
  position: absolute;
  z-index: 1;
  top: 1.7rem;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  translate: -50% -50%;
  border-radius: 50%;
  color: #fff;
  background: var(--ui-color-primary-600);
  box-shadow:
    0 0 0 4px color-mix(in oklab, var(--ui-bg) 70%, transparent),
    0 0.5rem 1rem -0.3rem #0006;
}
.parcel.go {
  transition:
    left 1.1s cubic-bezier(0.5, 0, 0.2, 1),
    opacity 0.4s 1.9s;
}
.parcel.ok {
  background: var(--ui-color-success-700);
}
.parcel.bad {
  background: var(--ui-color-error-600);
}
.facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}
@media (min-width: 640px) {
  .facts {
    grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  }
}
.facts div {
  padding: 0.65rem 0.9rem;
  border-radius: var(--r-in);
  transition: background 0.4s;
}
dt {
  font-size: 0.8125rem;
  color: var(--ui-text-toned);
}
dd {
  min-height: 2.5em;
  font-weight: 640;
  line-height: 1.25;
  color: var(--ui-text-highlighted);
}
.facts .ok {
  background: color-mix(in oklab, var(--ui-color-success-500) 18%, var(--ui-bg));
}
.facts .bad {
  background: color-mix(in oklab, var(--ui-color-error-500) 18%, var(--ui-bg));
}
.facts .wait {
  background: color-mix(in oklab, var(--person) 16%, var(--ui-bg));
}
.line {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  width: 100%;
  padding: 0.4rem 0.7rem;
  border-radius: var(--r-in);
  text-align: left;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.line b {
  font-weight: 560;
}
.line:hover b {
  color: var(--ui-text-highlighted);
}
.line:focus-visible {
  outline: 2px solid var(--ui-primary);
}
.line.now {
  background: var(--ui-bg);
}
.line.now b,
.line.past b {
  color: var(--ui-text-highlighted);
}
.line.now b {
  font-weight: 660;
}
.dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 50%;
  font-size: 0.8125rem;
  box-shadow: inset 0 0 0 1.5px var(--ui-border-accented);
}
.past .dot,
.now .dot {
  color: #fff;
  background: var(--ui-color-primary-600);
  box-shadow: none;
}
.past.ok .dot,
.now.ok .dot {
  background: var(--ui-color-success-700);
}
.past.bad .dot,
.now.bad .dot {
  background: var(--ui-color-error-600);
}
@media (max-width: 639px) {
  .actor {
    width: 4.2rem;
    font-size: 0.6875rem;
  }
  .actor i {
    width: 2.8rem;
    height: 2.8rem;
    font-size: 1.2rem;
  }
  .track::before,
  .parcel {
    top: 1.4rem;
  }
  .parcel {
    width: 1.7rem;
    height: 1.7rem;
  }
  .track {
    height: 6rem;
  }
}
</style>
