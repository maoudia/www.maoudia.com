<script setup lang="ts">
// The lifecycle of a change in the three ways to work, and four questions that say which one fits.
const { lang } = useSite()
const level = useLevel()
const texts = computed(() => method[lang.value])
const need = reactive<Need>({ clear: true, checkable: true, often: true, costly: true })
const result = computed(() => assessNeed(need))
const id = useId()
const keys = ['clear', 'checkable', 'often', 'costly'] as const
const first = useCrowd(() => level.value)
// The answer also moves the line above.
watch(result, (value) => {
  level.value = value.level
})
</script>

<template>
  <div class="not-prose">
    <div class="pane r-pane chain p-5 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <EraSwitch />
        <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm text-toned">
          <li v-for="(name, who) in texts.who" :key="who" class="flex items-center gap-2">
            <span class="flex gap-0.5" aria-hidden="true"
              ><svg v-if="who !== 'agent'" viewBox="-12 -16 24 29" class="who"><PersonFace :seed="first + 20" /></svg
              ><AgentFace v-if="who !== 'person'" /></span
            >{{ name }}
          </li>
        </ul>
      </div>
      <p class="mt-6 sm:min-h-14 max-w-3xl text-toned" aria-live="polite">
        <strong class="text-highlighted">{{ texts.levels[level].short }}.</strong> {{ texts.levels[level].text }}
      </p>
      <ol class="line mt-8">
        <li v-for="(who, i) in whoDoes(level)" :key="i" :style="{ '--i': i }">
          <span class="node" :class="who" aria-hidden="true"
            ><i
              ><svg viewBox="-12 -16 24 29"><PersonFace :seed="first + i" /></svg></i
            ><i><AgentFace :mood="first + i" /></i
          ></span>
          <span class="font-medium text-highlighted">{{ texts.steps[i] }}</span>
          <span class="text-sm text-toned">{{ texts.who[who] }}</span>
        </li>
      </ol>
    </div>
    <div class="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <fieldset class="pane r-pane p-5 sm:p-8">
        <legend class="sr-only">{{ texts.checkTitle }}</legend>
        <p class="display text-2xl" aria-hidden="true">{{ texts.checkTitle }}</p>
        <p class="mt-2 text-toned">{{ texts.checkText }}</p>
        <div class="mt-5 divide-y divide-default">
          <label
            v-for="key in keys"
            :key="key"
            :for="id + key"
            class="flex cursor-pointer items-center justify-between gap-4 py-3 font-medium text-highlighted"
            >{{ texts.questions[key]
            }}<USwitch :id="id + key" v-model="need[key]" color="neutral" :aria-label="texts.questions[key]"
          /></label>
        </div>
      </fieldset>
      <div class="pane r-pane flex flex-col justify-center p-5 sm:p-8" aria-live="polite">
        <p class="text-sm font-medium text-muted">{{ texts.fits }}</p>
        <p class="display mt-2 flex items-center gap-4 text-4xl">
          <LevelMark :level="result.level" class="h-9" />{{ texts.levels[result.level].name }}
        </p>
        <p class="mt-4 text-lg text-toned">{{ texts.reasons[result.reason] }}</p>
        <p class="mt-5 text-sm text-muted">{{ texts.limits }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.who {
  width: 1.5rem;
  height: 1.8rem;
}
.line {
  display: grid;
  gap: 1rem;
}
.line li {
  position: relative;
  display: grid;
  grid-template-columns: 5.4rem 1fr;
  align-items: center;
  column-gap: 1rem;
}
.line li .node {
  grid-row: span 2;
}
.line li::before {
  content: '';
  position: absolute;
  left: 2.7rem;
  top: 50%;
  height: calc(100% + 1rem);
  width: 2px;
  background: var(--ui-border-accented);
}
.line li:last-child::before {
  display: none;
}
.node {
  position: relative;
  width: 5.4rem;
  height: 3.1rem;
  background: var(--ui-bg);
  border-radius: 99px;
  box-shadow: inset 0 0 0 1px var(--ui-border);
}

.node svg {
  height: 100%;
}
.node .agent-face {
  width: 2.6rem;
  margin: 0;
}
/* Two badges that part, meet or leave one alone. */
.node i {
  position: absolute;
  inset: 0.25rem auto 0.25rem 1.35rem;
  display: grid;
  place-items: center;
  width: 2.7rem;
  transition:
    transform 0.5s calc(var(--i) * 45ms) cubic-bezier(0.3, 1.4, 0.4, 1),
    opacity 0.4s calc(var(--i) * 45ms);
}
.node.person i:last-child,
.node.agent i:first-child {
  transform: scale(0);
  opacity: 0;
}
.node.both i:first-child {
  transform: translateX(-1.1rem);
}
.node.both i:last-child {
  transform: translateX(1.1rem);
}
/* The room decides, not the window: this block also lives in a narrow page. Two rows of four, then one row of eight. */
.chain {
  container-type: inline-size;
}
@container (min-width: 30rem) {
  .line {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1.75rem 0.5rem;
  }
  .line li {
    display: flex;
    flex-direction: column;
    text-align: center;
    gap: 0.15rem;
  }
  .line li .node {
    margin-bottom: 0.6rem;
  }
  .line li::before {
    left: 50%;
    top: 1.55rem;
    height: 2px;
    width: calc(100% + 0.5rem);
  }
  .line li:nth-child(4)::before {
    display: none;
  }
  .node {
    z-index: 1;
  }
}
@container (min-width: 58rem) {
  .line {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
  .line li:nth-child(4)::before {
    display: block;
  }
}
</style>
