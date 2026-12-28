<script setup lang="ts">
// A pull request the visitor reviews: the agent writes, a test fails, the agent fixes it, then a person decides.
type Step = 'writing' | 'testing' | 'failed' | 'fixing' | 'retesting' | 'waiting' | 'merged'
const { t } = useSite()
const texts = computed(() => t.value.demo)
const TESTS = 36
const BROKEN = 22
const draft = 'return total / count;'
const fixed = 'return count == 0 ? 0 : total / count;'

// The server renders the final state, so the card makes sense without JavaScript or motion.
const step = ref<Step>('waiting')
const typed = ref(fixed)
const passed = ref(TESTS)
const reviewed = ref(false)
const tests = computed(() => TESTS + (reviewed.value ? 1 : 0))
let timer: ReturnType<typeof setTimeout> | undefined
let run = 0
const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    timer = setTimeout(resolve, ms)
  })
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

async function type(code: string, from: number, id: number) {
  for (let i = from; i <= code.length && id === run; i++) {
    typed.value = code.slice(0, i)
    await wait(38)
  }
}
async function test(until: number, id: number) {
  for (let i = 0; i <= until && id === run; i++) {
    passed.value = i
    await wait(26)
  }
}
async function play() {
  const id = ++run
  reviewed.value = false
  passed.value = 0
  typed.value = ''
  step.value = 'writing'
  await wait(500)
  await type(draft, 0, id)
  if (id !== run) return
  step.value = 'testing'
  await test(BROKEN, id)
  if (id !== run) return
  step.value = 'failed'
  await wait(1900)
  if (id !== run) return
  step.value = 'fixing'
  await type(fixed, 7, id)
  if (id !== run) return
  step.value = 'retesting'
  await test(TESTS, id)
  if (id !== run) return
  step.value = 'waiting'
}
async function sendBack() {
  const id = ++run
  reviewed.value = true
  if (still()) {
    passed.value = tests.value
    return
  }
  step.value = 'fixing'
  await wait(1100)
  if (id !== run) return
  step.value = 'retesting'
  await test(tests.value, id)
  if (id !== run) return
  step.value = 'waiting'
}
onMounted(() => {
  if (!still()) play()
})
onBeforeUnmount(() => {
  run++
  clearTimeout(timer)
})

const person = computed(() => step.value === 'waiting' || step.value === 'merged')
const color = computed(() => {
  if (step.value === 'failed') return 'error'
  return person.value ? 'secondary' : 'primary'
})
const status = computed(() => (step.value === 'retesting' ? texts.value.testing : texts.value[step.value]))
const note = computed(
  () =>
    (
      ({
        failed: texts.value.error,
        waiting: reviewed.value ? texts.value.reviewed : texts.value.ok,
        merged: texts.value.done,
      }) as Partial<Record<Step, string>>
    )[step.value] ?? '',
)
</script>

<template>
  <div class="demo relative" :class="[person ? 'person' : 'agent', step]">
    <UCard
      :ui="{
        root: 'relative sheet',
        header: 'flex items-start justify-between gap-4',
        body: 'space-y-5',
        footer: 'flex flex-wrap items-center gap-2',
      }"
    >
      <template #header>
        <div>
          <p class="font-semibold text-highlighted">{{ texts.title }}</p>
          <p class="flex items-center gap-1.5 text-sm text-muted">
            <UIcon name="i-lucide-git-pull-request-arrow" class="size-4 text-(--agent)" />{{ texts.by }}
          </p>
        </div>
        <UBadge :color="color" variant="subtle" class="shrink-0 gap-1.5 rounded-full">
          <span class="pulse size-1.5 rounded-full bg-current" aria-hidden="true" />{{ status }}
        </UBadge>
      </template>

      <pre
        class="overflow-x-auto well rounded-(--r-in) py-3 font-mono text-[13px]/6"
        tabindex="0"
        aria-label="PriceStats.java"
      ><code><span class="line"><b>1</b>static long average(long total, int count) {</span><span class="line added"><b>2</b>  {{ typed }}<i v-if="step === 'writing' || step === 'fixing'" class="caret" /></span><span class="line"><b>3</b>}</span></code></pre>

      <div class="tests" role="img" :aria-label="status">
        <span
          v-for="n in tests"
          :key="n"
          :class="{ ok: n <= passed && !(step === 'failed' && n === passed), bad: step === 'failed' && n === passed }"
        />
      </div>
      <p class="min-h-12 text-sm" :class="step === 'failed' ? 'font-mono text-error' : 'text-muted'">{{ note }}</p>

      <template #footer>
        <template v-if="step !== 'merged'">
          <UButton
            :label="texts.approve"
            icon="i-lucide-check"
            color="neutral"
            :disabled="step !== 'waiting'"
            @click="step = 'merged'"
          />
          <UButton
            :label="texts.back"
            color="neutral"
            variant="outline"
            :disabled="step !== 'waiting' || reviewed"
            @click="sendBack"
          />
        </template>
        <UButton
          v-else
          :label="texts.replay"
          icon="i-lucide-rotate-ccw"
          color="neutral"
          variant="outline"
          @click="play"
        />
        <span class="ml-auto text-sm text-muted">{{ texts.example }}</span>
      </template>
    </UCard>
  </div>
</template>

<style scoped>
/* A light runs around the card: blue while the agent works, orange when it is the person's turn. */
@property --turn {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
.demo::before {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: calc(var(--r) + 2px);
  --light: var(--agent);
  background: conic-gradient(from var(--turn), transparent 55%, var(--light));
  transition: opacity 0.4s;
}
.demo.person::before {
  --light: var(--person);
  background: var(--light);
  opacity: 0.85;
}
.demo.merged::before {
  --light: var(--ui-success);
}
.line {
  display: block;
  padding: 0 1rem 0 0;
  white-space: pre;
}
.line b {
  display: inline-block;
  width: 2.75rem;
  padding-right: 1rem;
  text-align: right;
  font-weight: 400;
  color: var(--ui-text-dimmed);
  user-select: none;
}
.added {
  background: var(--agent-soft);
}
.caret {
  display: inline-block;
  width: 0.5em;
  height: 1.1em;
  vertical-align: text-bottom;
  background: var(--agent);
}
.tests {
  display: grid;
  grid-template-columns: repeat(18, 1fr);
  gap: 5px;
}
.tests span {
  aspect-ratio: 1;
  border-radius: 3px;
  background: var(--ui-bg-accented);
  transition:
    background 0.2s,
    transform 0.3s;
}
.tests .ok {
  background: var(--ui-success);
}
.tests .bad {
  background: var(--ui-error);
  transform: scale(1.35);
}
@media (prefers-reduced-motion: no-preference) {
  .demo.agent::before {
    animation: turn 2.6s linear infinite;
  }
  .agent .pulse {
    animation: pulse 1s ease-in-out infinite alternate;
  }
  .merged .tests span {
    animation: hop 0.5s ease-out;
    animation-delay: calc(sibling-index() * 14ms);
  }
  @keyframes turn {
    to {
      --turn: 360deg;
    }
  }
  @keyframes pulse {
    to {
      opacity: 0.25;
    }
  }
  @keyframes hop {
    40% {
      transform: translateY(-9px);
    }
  }
}
</style>
