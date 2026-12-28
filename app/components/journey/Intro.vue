<script setup lang="ts">
// The invitation over the road. Without WebGL, it says so instead.
defineProps<{ status: 'loading' | 'ready' | 'none'; asked?: 'play' | 'watch' }>()
const emit = defineEmits<{ start: [how: 'play' | 'watch'] }>()
const { lang } = useSite()
const texts = computed(() => pageText[lang.value].journey)
</script>

<template>
  <div class="intro">
    <div class="pane pane-thick r-pane max-w-md p-6 sm:p-8">
      <h2 class="display text-3xl sm:text-4xl">{{ texts.title }}</h2>
      <p class="mt-3 text-toned">{{ status === 'none' ? texts.none : texts.text }}</p>
      <div v-if="status !== 'none'" class="mt-6 flex flex-wrap gap-2.5">
        <UButton
          :label="texts.play"
          size="xl"
          color="secondary"
          icon="i-lucide-gamepad-2"
          :loading="asked === 'play'"
          class="text-(--ui-color-neutral-950)"
          @click="emit('start', 'play')"
        />
        <UButton
          :label="texts.watch"
          size="xl"
          color="neutral"
          variant="outline"
          :loading="asked === 'watch'"
          @click="emit('start', 'watch')"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.intro {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: clamp(1rem, 3vw, 2.25rem);
}
</style>
