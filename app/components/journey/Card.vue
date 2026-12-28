<script setup lang="ts">
// What the road says now: the role of the last stop, the closed gate, or how to move.
defineProps<{ job?: RolePage; done: boolean; atGate: boolean }>()
const emit = defineEmits<{ open: [] }>()
const { lang } = useSite()
const texts = computed(() => pageText[lang.value].journey)
</script>

<template>
  <div aria-live="polite">
    <Transition name="card" mode="out-in">
      <span v-if="done" key="done" />
      <div v-else-if="atGate" key="gate" class="pane pane-thick r-pane w-72 max-w-full p-5 sm:w-88">
        <p class="display text-2xl">{{ texts.gateTitle }}</p>
        <p class="mt-2 text-sm text-toned">{{ texts.gateText }}</p>
        <UButton
          :label="texts.open"
          color="secondary"
          size="lg"
          class="mt-4 text-(--ui-color-neutral-950)"
          @click="emit('open')"
        />
      </div>
      <div v-else-if="job" :key="job.path" class="pane pane-thick r-pane w-72 max-w-full p-5 sm:w-88">
        <p class="text-xs font-medium text-muted">{{ period(job, lang) }}</p>
        <p class="display mt-1 text-xl">{{ job.title }}</p>
        <p class="text-sm text-toned">{{ job.company }}</p>
        <p class="mt-2 text-sm max-sm:hidden">{{ job.summary }}</p>
        <ULink
          :to="`${lang === 'fr' ? '/fr' : ''}/experience/#${roleId(job.path)}`"
          class="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-4"
          >{{ texts.more }}</ULink
        >
      </div>
      <p v-else key="help" class="pane pane-thick r-pane px-4 py-2.5 text-sm text-toned">
        <span class="max-sm:hidden">{{ texts.keys }}</span><span class="sm:hidden">{{ texts.touch }}</span>
      </p>
    </Transition>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .card-enter-active,
  .card-leave-active {
    transition:
      opacity 0.25s,
      transform 0.35s cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  .card-enter-from {
    opacity: 0;
    transform: translateY(14px) scale(0.96);
  }
  .card-leave-to {
    opacity: 0;
  }
}
</style>
