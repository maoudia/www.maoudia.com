<script setup lang="ts">
// What the visitor reads and decides at each phase. The line itself is run by the game.
defineProps<{
  phase: 'need' | 'ask' | 'work' | 'review' | 'live'
  station: number
  need: (typeof factoryText)[Lang]['needs'][number]
  /** One change was already asked: the next step is to ship. */
  changed: boolean
}>()
const emit = defineEmits<{ pick: [i: number]; answer: [i: number]; approve: []; change: []; restart: [] }>()
const { lang, to } = useSite()
const texts = computed(() => factoryText[lang.value])
</script>

<template>
  <div>
    <template v-if="phase === 'need'">
      <h3 class="display text-2xl sm:text-3xl">{{ texts.ask }}</h3>
      <p class="mt-2 text-toned">{{ texts.text }}</p>
      <div class="mt-6 grid gap-3 sm:grid-cols-3">
        <button v-for="(one, i) in texts.needs" :key="one.id" type="button" class="need" @click="emit('pick', i)">
          <UIcon :name="one.icon" class="size-7 text-(--person)" /><b>{{ one.name }}</b
          ><span>{{ one.need }}</span>
        </button>
      </div>
    </template>
    <template v-else-if="phase === 'ask'">
      <p class="flex items-center gap-2 text-sm text-toned"><AgentFace :mood="6" />{{ texts.vague }}</p>
      <h3 class="display mt-2 text-2xl sm:text-3xl">{{ need.question }}</h3>
      <div class="mt-6 grid gap-3 sm:grid-cols-2">
        <button v-for="(one, i) in need.options" :key="one" type="button" class="need" @click="emit('answer', i)">
          <b>{{ one }}</b>
        </button>
      </div>
    </template>
    <template v-else-if="phase === 'work'"
      ><p class="text-sm text-toned">{{ texts.steps[station]!.who }}</p>
      <h3 class="display mt-1 text-2xl sm:text-3xl">{{ texts.steps[station]!.name }}</h3>
      <p class="mt-2 text-lg text-toned">{{ texts.steps[station]!.text }}</p></template
    >
    <template v-else-if="phase === 'review'">
      <p class="flex items-center gap-2 text-sm text-toned">
        <UIcon name="i-lucide-user-round" class="size-4 text-(--person)" />{{ texts.yours }}
      </p>
      <h3 class="display mt-2 text-2xl sm:text-3xl">{{ texts.review }}</h3>
      <p class="mt-2 text-toned">{{ texts.reviewText }}</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <UButton
          :label="texts.approve"
          icon="i-lucide-rocket"
          color="secondary"
          size="xl"
          class="text-(--ui-color-neutral-950)"
          @click="emit('approve')"
        /><UButton
          v-if="!changed"
          :label="texts.change"
          icon="i-lucide-undo-2"
          color="neutral"
          variant="outline"
          size="xl"
          @click="emit('change')"
        />
      </div>
    </template>
    <template v-else>
      <h3 class="display text-2xl sm:text-3xl">{{ texts.live }}</h3>
      <p class="mt-2 text-lg text-toned">{{ texts.liveText }}</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <UButton
          :label="texts.another"
          icon="i-lucide-rotate-ccw"
          color="neutral"
          size="lg"
          @click="emit('restart')"
        /><UButton
          :to="to('software-factory/')"
          :label="texts.more"
          color="neutral"
          variant="ghost"
          size="lg"
          trailing-icon="i-lucide-arrow-right"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
.need {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1.1rem 1.2rem;
  text-align: left;
  line-height: 1.35;
  color: var(--ui-text-toned);
  background: var(--ui-bg);
  border-radius: var(--r-in);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
  cursor: pointer;
  transition:
    box-shadow 0.2s,
    translate 0.2s;
}
.need b {
  color: var(--ui-text-highlighted);
}
.need .iconify + b {
  margin-top: 0.4rem;
}
.need:hover {
  box-shadow: inset 0 0 0 2px var(--person);
  translate: 0 -2px;
}
.need:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
</style>
