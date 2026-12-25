<script setup lang="ts">
// The lifecycle of a change in the three ways to work, and four questions that say which one fits.
const { lang } = useSite()
const level = useLevel()
const m = computed(() => method[lang.value])
const need = reactive<Need>({ clear: true, checkable: true, often: true, costly: true })
const result = computed(() => assessNeed(need))
const keys = ['clear', 'checkable', 'often', 'costly'] as const
// The answer also moves the line above.
watch(result, (value) => { level.value = value.level })
</script>

<template>
  <div class="not-prose">
    <div class="pane r-pane p-5 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <EraSwitch />
        <ul class="flex flex-wrap gap-x-5 gap-y-1 text-sm text-toned"><li v-for="(name, who) in m.who" :key="who" class="flex items-center gap-2"><span class="flex gap-0.5" aria-hidden="true"><i v-if="who !== 'agent'" class="who person"><UIcon name="i-lucide-user-round" /></i><i v-if="who !== 'person'" class="who agent"><UIcon name="i-lucide-bot" /></i></span>{{ name }}</li></ul>
      </div>
      <ol class="line mt-8">
        <li v-for="(who, i) in whoDoes(level)" :key="i" :style="{ '--i': i }">
          <span class="node" :class="who" aria-hidden="true"><i><UIcon name="i-lucide-user-round" /></i><i><UIcon name="i-lucide-bot" /></i></span>
          <span class="font-medium text-highlighted">{{ m.steps[i] }}</span>
          <span class="text-sm text-toned">{{ m.who[who] }}</span>
        </li>
      </ol>
      <p class="mt-8 max-w-3xl text-toned" aria-live="polite"><strong class="text-highlighted">{{ m.levels[level].short }}.</strong> {{ m.levels[level].text }}</p>
    </div>
    <div class="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <fieldset class="pane r-pane p-5 sm:p-8">
        <legend class="sr-only">{{ m.checkTitle }}</legend>
        <p class="display text-2xl" aria-hidden="true">{{ m.checkTitle }}</p>
        <p class="mt-2 text-toned">{{ m.checkText }}</p>
        <div class="mt-5 divide-y divide-default">
          <label v-for="key in keys" :key="key" class="flex cursor-pointer items-center justify-between gap-4 py-3 font-medium text-highlighted">{{ m.questions[key] }}<USwitch v-model="need[key]" color="neutral" :aria-label="m.questions[key]" /></label>
        </div>
      </fieldset>
      <div class="pane r-pane flex flex-col justify-center p-5 sm:p-8" aria-live="polite">
        <p class="text-sm font-medium text-muted">{{ m.fits }}</p>
        <p class="display mt-2 flex items-center gap-4 text-4xl"><LevelMark :level="result.level" class="h-9" />{{ m.levels[result.level].name }}</p>
        <p class="mt-4 text-lg text-toned">{{ m.reasons[result.reason] }}</p>
        <p class="mt-5 text-sm text-muted">{{ m.limits }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.who, .node i { display: grid; place-items: center; border-radius: 50%; color: var(--ui-color-neutral-950); background: var(--person); }
.who { width: 1.4rem; height: 1.4rem; font-size: 0.85rem; }
.who.agent, .node i:last-child { color: white; background: var(--ui-color-primary-600); }
.line { display: grid; gap: 1rem; }
.line li { position: relative; display: grid; grid-template-columns: 4.4rem 1fr; align-items: center; column-gap: 1rem; }
.line li .node { grid-row: span 2; }
.line li::before { content: ''; position: absolute; left: 2.2rem; top: 50%; height: calc(100% + 1rem); width: 2px; background: var(--ui-border-accented); }
.line li:last-child::before { display: none; }
.node { position: relative; width: 4.4rem; height: 2.6rem; background: var(--ui-bg); border-radius: 99px; box-shadow: inset 0 0 0 1px var(--ui-border); }
/* Two badges that part, meet or leave one alone. */
.node i { position: absolute; top: 0.4rem; left: 1.3rem; width: 1.8rem; height: 1.8rem; font-size: 1.1rem; transition: transform 0.5s calc(var(--i) * 45ms) cubic-bezier(0.3, 1.4, 0.4, 1), opacity 0.4s calc(var(--i) * 45ms); }
.node.person i:last-child, .node.agent i:first-child { transform: scale(0); opacity: 0; }
.node.both i:first-child { transform: translateX(-0.95rem); } .node.both i:last-child { transform: translateX(0.95rem); }
@media (min-width: 1024px) {
  .line { grid-template-columns: repeat(8, 1fr); gap: 0.5rem; }
  .line li { display: flex; flex-direction: column; text-align: center; gap: 0.15rem; }
  .line li .node { margin-bottom: 0.6rem; }
  .line li::before { left: 50%; top: 1.3rem; height: 2px; width: calc(100% + 0.5rem); }
  .node { z-index: 1; }
}
</style>
