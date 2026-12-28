<script setup lang="ts">
// The words of a banner: written by the person, or taken from a list.
defineProps<{ ideas: readonly string[]; calls: readonly string[] }>()
defineEmits<{ reset: [] }>()
const title = defineModel<string>('title', { required: true })
const line = defineModel<string>('line', { required: true })
const call = defineModel<string>('call', { required: true })
/** The person wrote their own words. */
const mine = defineModel<boolean>('mine', { required: true })
const { lang } = useSite()
const text = computed(() => studioText[lang.value])
const id = useId()
function takeIdea(idea: string) {
  title.value = idea
  mine.value = true
}
</script>

<template>
  <section class="pane r-pane card">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 class="mb-0!">{{ text.words }}</h3>
      <UButton
        v-if="mine"
        icon="i-lucide-undo-2"
        :label="text.reset"
        size="sm"
        color="neutral"
        variant="ghost"
        @click="$emit('reset')"
      />
    </div>
    <div class="grid gap-x-6 gap-y-3 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <label :for="`${id}title`" class="field"
          >{{ text.title
          }}<UTextarea
            :id="`${id}title`"
            v-model="title"
            :rows="3"
            maxlength="120"
            autoresize
            size="xl"
            class="w-full"
            :ui="{ base: 'rounded-(--r-in) text-lg font-semibold' }"
            @update:model-value="mine = true"
        /></label>
        <p class="mt-1.5 text-sm text-muted">{{ text.titleNote }}</p>
      </div>
      <div class="grid content-start gap-3">
        <label :for="`${id}line`" class="field"
          >{{ text.line
          }}<UInput
            :id="`${id}line`"
            v-model="line"
            maxlength="90"
            class="w-full"
            @update:model-value="mine = true" /></label
        ><label :for="`${id}call`" class="field"
          >{{ text.call }}<UInput :id="`${id}call`" v-model="call" maxlength="60" class="w-full"
        /></label>
      </div>
    </div>
    <p class="mt-4 mb-2 text-sm font-semibold text-toned">{{ text.ideas }}</p>
    <div class="chips">
      <BrandChip v-for="idea in ideas" :key="idea" :on="title === idea" @pick="takeIdea(idea)">{{
        idea.replaceAll('\n', ' ')
      }}</BrandChip>
    </div>
    <p class="mt-4 mb-2 text-sm font-semibold text-toned">{{ text.call }}</p>
    <div class="chips">
      <BrandChip v-for="choice in [...calls, '']" :key="choice" :on="call === choice" @pick="call = choice">{{
        choice || text.noCall
      }}</BrandChip>
    </div>
  </section>
</template>
