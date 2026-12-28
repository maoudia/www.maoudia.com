<script setup lang="ts">
// A story told by messages between a few actors: a parcel of information travels, the facts change, and each step says why.
const props = defineProps<{ story: Story }>()
const { lang } = useSite()
const { still } = useLook()
const texts = computed(() => labs[lang.value])
const at = ref(0)
const step = ref(0)
const playing = ref(false)
const arrived = ref(true)
const one = computed(() => props.story.cases[at.value]!)
const last = computed(() => step.value === one.value.steps.length - 1)
const message = computed(() => one.value.steps[step.value]!)
const facts = computed(() => factsAfter(props.story, one.value.steps, step.value))
const button = computed(() => {
  if (playing.value) return { label: texts.value.pause, icon: 'i-lucide-pause' }
  if (last.value) return { label: texts.value.again, icon: 'i-lucide-rotate-ccw' }
  return { label: texts.value.play, icon: 'i-lucide-play' }
})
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
  if (playing.value) timer = setTimeout(goOn, 2900)
}
function goOn() {
  if (last.value) playing.value = false
  else show(step.value + 1)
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

    <LabsFlowTrack :actors="story.actors" :message="message" :trip="`${at}-${step}`" :arrived="arrived" />

    <dl class="facts" :style="{ '--n': facts.length }">
      <div v-for="fact in facts" :key="fact.name" class="well" :class="fact.tone">
        <dt>{{ fact.name }}</dt>
        <dd>{{ fact.value }}</dd>
      </div>
    </dl>

    <ol class="mt-5 space-y-1" :aria-label="texts.steps">
      <li v-for="(item, i) in one.steps" :key="item[2]">
        <button
          type="button"
          class="line"
          :class="[item[4], i < step && 'past', i === step && 'now']"
          :aria-current="i === step ? 'step' : undefined"
          @click="jump(i)"
        >
          <span class="dot"
            ><UIcon v-if="i <= step" :name="toneIcon(item[4])" /><template v-else>{{ i + 1 }}</template></span
          >
          <span
            ><b>{{ item[2] }}</b
            ><span v-if="i === step" class="block text-sm text-toned">{{ item[3] }}</span></span
          >
        </button>
      </li>
    </ol>
    <UButton
      :label="button.label"
      :icon="button.icon"
      color="neutral"
      variant="ghost"
      class="mt-3 -ml-2"
      @click="play"
    />
  </div>
</template>

<style scoped>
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
</style>
