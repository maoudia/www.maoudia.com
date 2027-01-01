<script setup lang="ts">
// The conversation: what was said, or where to start, and the field to ask.
const props = defineProps<{ brain: GuideBrainState; conversation: Conversation; starters: Starters }>()
const emit = defineEmits<{ visit: [] }>()
const { lang, t, to } = useSite()
const guide = computed(() => guideText[lang.value])
const { kind, smart, turnOn } = props.brain
const { state, waiting, share } = props.brain.browser
const { words, busy, talk, send, stop, undo } = props.conversation
const { tries, places, shuffle } = props.starters
const input = useTemplateRef('input')
const end = useTemplateRef('end')

// The last words stay in sight while they are written.
watch(
  [() => talk.value.length, () => talk.value.at(-1)?.text, () => talk.value.at(-1)?.links.length],
  () => end.value?.scrollIntoView({ block: 'nearest' }),
  { flush: 'post' },
)
// The visitor just opened this panel to write: the keyboard goes with them, and does not have to cross the page.
let focusing: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  focusing = setTimeout(() => input.value?.inputRef?.focus())
})
onBeforeUnmount(() => clearTimeout(focusing))
</script>

<template>
  <div v-if="talk.length" class="mb-4 space-y-4" aria-live="polite" :aria-busy="busy">
    <GuideMessage v-for="(one, i) in talk" :key="i" :message="one" @undo="undo(one)" />
    <span ref="end" />
  </div>
  <template v-else>
    <GuideBubble>{{ guide.hi }}</GuideBubble>
    <ul class="my-4 flex flex-wrap gap-1.5">
      <li v-for="one in tries" :key="one">
        <UButton :label="one" size="sm" color="neutral" variant="outline" @click="send(one)" />
      </li>
      <li>
        <UButton
          :label="guide.others"
          icon="i-lucide-dices"
          size="sm"
          color="neutral"
          variant="ghost"
          @click="shuffle"
        />
      </li>
      <li>
        <UButton
          :to="to('made-to-measure/')"
          :label="guide.compose"
          icon="i-lucide-layout-dashboard"
          size="sm"
          color="neutral"
          variant="ghost"
        />
      </li>
      <li>
        <UButton
          :label="t.look.surprise"
          icon="i-lucide-wand-sparkles"
          size="sm"
          color="neutral"
          variant="ghost"
          @click="send(t.look.surprise)"
        />
      </li>
    </ul>
  </template>
  <form class="flex items-center gap-2" @submit.prevent="send()">
    <UInput
      ref="input"
      v-model="words"
      :aria-label="guide.talk"
      :placeholder="guide.example"
      maxlength="500"
      size="lg"
      class="min-w-0 flex-1"
    />
    <UButton
      v-if="busy && smart"
      type="button"
      icon="i-lucide-square"
      size="lg"
      color="neutral"
      :aria-label="guide.stop"
      @click="stop"
    /><UButton v-else type="submit" icon="i-lucide-arrow-up" size="lg" color="neutral" :aria-label="guide.send" />
  </form>
  <div v-if="kind === 'browser' && (state === 'downloadable' || state === 'downloading')" class="offer mt-4">
    <p class="text-sm text-toned">{{ guide.offer }}</p>
    <UButton
      v-if="!waiting"
      :label="guide.turnOn"
      icon="i-lucide-sparkles"
      color="primary"
      class="mt-3"
      @click="turnOn"
    />
    <UProgress v-else :model-value="Math.round(share * 100)" class="mt-3" :aria-label="guide.loading" />
  </div>
  <ul v-if="!talk.length" class="mt-4 grid gap-0.5">
    <li v-for="one in places" :key="one.to">
      <UButton
        :to="to(one.to)"
        :label="one.label"
        :icon="one.icon"
        color="neutral"
        variant="ghost"
        block
        class="justify-start"
      />
    </li>
    <li>
      <UButton
        :label="t.watch"
        icon="i-lucide-mouse-pointer-2"
        color="neutral"
        variant="ghost"
        block
        class="justify-start"
        @click="emit('visit')"
      />
    </li>
  </ul>
</template>

<style scoped>
.offer {
  padding: 0.9rem 1rem;
  border-radius: var(--r-in);
  background: var(--agent-soft);
}
</style>
