<script setup lang="ts">
// The choice of the model that speaks.
const props = defineProps<{ brain: GuideBrainState }>()
const { lang } = useSite()
const words = computed(() => guideText[lang.value].brain)
const { kind, pick } = props.brain
const { state } = props.brain.browser
const { model } = props.brain.own
</script>

<template>
  <div>
    <h2 class="text-base font-semibold text-highlighted">{{ words.title }}</h2>
    <div class="mt-3 grid gap-2">
      <button
        type="button"
        class="brain"
        :class="kind === 'facts' && 'chosen'"
        :aria-pressed="kind === 'facts'"
        @click="pick('facts')"
      >
        <UIcon name="i-lucide-list-checks" /><span
          ><b>{{ words.facts }}</b
          >{{ words.factsNote }}</span
        >
      </button>
      <button
        type="button"
        class="brain"
        :class="kind === 'browser' && state !== 'unavailable' && 'chosen'"
        :aria-pressed="kind === 'browser' && state !== 'unavailable'"
        :disabled="state === 'unavailable'"
        @click="pick('browser')"
      >
        <UIcon name="i-lucide-monitor-smartphone" /><span
          ><b>{{ words.browser }}</b
          >{{ state === 'unavailable' ? words.browserNone : words.browserNote }}</span
        >
      </button>
      <div class="brain own" :class="kind === 'own' && model && 'chosen'">
        <UIcon name="i-lucide-server" />
        <GuideOwnServer :brain="brain" class="min-w-0 flex-1" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.brain {
  display: flex;
  gap: 0.75rem;
  width: 100%;
  padding: 0.8rem 0.95rem;
  border-radius: var(--r-in);
  text-align: left;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--ui-text-toned);
  background: var(--ui-bg-elevated);
  cursor: pointer;
}
.brain b {
  display: block;
  font-size: 0.9375rem;
  color: var(--ui-text-highlighted);
}
.brain > .iconify {
  flex: none;
  margin-top: 0.15rem;
  font-size: 1.2rem;
  color: var(--ui-text-highlighted);
}
.brain:disabled {
  opacity: 0.6;
  cursor: default;
}
.own {
  cursor: default;
}
</style>
