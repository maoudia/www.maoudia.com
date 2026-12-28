<script setup lang="ts">
// One question, its answer, and what can be done next.
const props = defineProps<{ message: Exchange }>()
const emit = defineEmits<{ undo: [] }>()
const { lang, to } = useSite()
const guide = computed(() => guideText[lang.value])
</script>

<template>
  <div class="space-y-2">
    <GuideBubble mine>{{ props.message.question }}</GuideBubble>
    <GuideBubble>{{ props.message.text || guide.thinking }}</GuideBubble>
    <div v-if="props.message.text" class="flex flex-wrap items-center gap-1.5">
      <UButton
        v-for="link in props.message.links"
        :key="link.path"
        :to="link.path"
        :label="link.title"
        trailing-icon="i-lucide-arrow-right"
        size="xs"
        color="neutral"
        variant="outline"
        class="max-w-full"
        :ui="{ label: 'truncate' }"
      /><UButton
        v-if="props.message.before"
        :label="guide.undo"
        icon="i-lucide-undo-2"
        size="xs"
        color="neutral"
        variant="outline"
        @click="emit('undo')"
      /><UButton
        v-if="props.message.lost"
        :to="to('hello/')"
        :label="guide.write"
        icon="i-lucide-mail"
        size="xs"
        color="neutral"
        variant="outline"
      />
    </div>
  </div>
</template>
