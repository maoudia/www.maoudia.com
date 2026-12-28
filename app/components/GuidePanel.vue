<script setup lang="ts">
// The panel of the assistant: the talk, the agent of the visitor, and the model that speaks. The talk goes on when another view is open.
import type { Mood } from '~/scenes/face'

const emit = defineEmits<{ mood: [Mood]; say: [string]; hush: []; visit: []; hide: []; sleep: [] }>()
const { lang, t } = useSite()
const guide = computed(() => guideText[lang.value])
const VIEWS = { talk: 'i-lucide-message-circle', agent: 'i-lucide-bot', brain: 'i-lucide-brain' } as const
const view = ref<keyof typeof VIEWS>('talk')

const mood = (next: Mood) => emit('mood', next)
const voice = useVoice(() => mood('idle'))
const brain = useBrain(mood)
const conversation = useConversation(brain, voice, { mood, say: (text) => emit('say', text), hush: () => emit('hush') })
const starters = useStarters()
const { aloud, voice: reader } = voice
const { note } = brain
const { lost } = brain.own
const setAloud = () => voice.toggle(conversation.talk.value.at(-1)?.text)
</script>

<template>
  <div>
    <div class="mb-4 flex items-center gap-2">
      <div class="seg flex-1" role="group" :aria-label="t.guide.name">
        <button
          v-for="(icon, id) in VIEWS"
          :key="id"
          type="button"
          :data-hint="`view-${id}`"
          class="view"
          :class="view === id && 'key'"
          :aria-pressed="view === id"
          @click="view = id"
        >
          <UIcon :name="icon" /><span>{{ guide.views[id] }}</span>
        </button>
      </div>
      <UButton
        v-if="reader"
        :icon="aloud ? 'i-lucide-volume-2' : 'i-lucide-volume-x'"
        :aria-label="aloud ? guide.quiet : guide.voice"
        :data-hint="aloud ? 'quiet' : 'voice'"
        :aria-pressed="aloud"
        color="neutral"
        variant="ghost"
        @click="setAloud"
      />
    </div>
    <GuideAgent v-if="view === 'agent'" />
    <GuideBrain v-else-if="view === 'brain'" :brain="brain" />
    <GuideTalk v-else :brain="brain" :conversation="conversation" :starters="starters" @visit="emit('visit')" />
    <p
      v-if="view !== 'brain' || !lost"
      class="mt-4 border-t border-default pt-3 text-xs text-muted"
      :class="lost && 'font-semibold text-error'"
      aria-live="polite"
    >
      {{ note }}
    </p>
    <div class="mt-3 flex flex-wrap gap-2">
      <UButton
        :label="guide.hide"
        icon="i-lucide-panel-right-close"
        size="sm"
        color="neutral"
        variant="outline"
        @click="emit('hide')"
      /><UButton
        :data-hint="guide.wakeUp"
        :label="guide.sleep"
        icon="i-lucide-moon"
        size="sm"
        color="neutral"
        variant="outline"
        @click="emit('sleep')"
      />
    </div>
  </div>
</template>

<style scoped>
.seg {
  display: grid;
  grid-template-columns: repeat(3, auto);
}
.view {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.45rem 0.4rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.view .iconify {
  flex: none;
}
</style>
