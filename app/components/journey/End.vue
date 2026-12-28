<script setup lang="ts">
// The end of the road: the assistant speaks, and the person arrives beside it.
import type { Face, Place } from '~/scenes/face'

const emit = defineEmits<{ encore: [] }>()
/** What the assistant answered last, and if the portrait is already there. The game keeps both while the road goes on. */
const said = defineModel<string>('said', { required: true })
const met = defineModel<boolean>('met', { required: true })
const { lang, to } = useSite()
const { still } = useLook()
const texts = computed(() => pageText[lang.value].journey)
let host: Face | undefined
// Here the assistant is the one who speaks, so the guide of the site leaves.
const away = useState('guide-away', () => false)
onMounted(() => {
  away.value = true
  setTimeout(() => (met.value = true), still() ? 0 : 700)
})
onBeforeUnmount(() => {
  away.value = false
})
function greet(face: Face) {
  host = face
  face.say(`${texts.value.doneTitle}. ${texts.value.doneText}`)
}
function poke(place: Place) {
  said.value = texts.value.pokes[place]
  host?.hush()
  host?.say(said.value)
}
function encore() {
  emit('encore')
  host?.cheer()
}
</script>

<template>
  <div class="end">
    <div class="both">
      <Avatar3d :label="texts.face" class="host" @press="poke" @ready="greet" />
      <NuxtLink :to="to('hello/')" class="me" :aria-label="texts.me"
        ><PortraitRing :filled="met ? 100 : 0" :seen="met" /><span class="chip">{{ texts.me }}</span></NuxtLink
      >
    </div>
    <div class="pane pane-thick r-pane talk">
      <p class="display text-2xl sm:text-3xl" aria-live="polite">{{ said || texts.doneTitle }}</p>
      <p class="mt-2 text-toned">{{ texts.doneText }}</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <UButton
          :to="to('hello/')"
          :label="texts.call"
          color="secondary"
          size="lg"
          class="text-(--ui-color-neutral-950)"
          icon="i-lucide-mail"
        /><UButton
          :label="texts.encore"
          icon="i-lucide-sparkles"
          color="neutral"
          variant="ghost"
          size="lg"
          @click="encore"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.end {
  position: absolute;
  z-index: 2;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1.25rem;
}
.both {
  display: flex;
  align-items: center;
  flex: none;
}
.host {
  flex: none;
  height: min(18rem, 40svh);
}
.me {
  position: relative;
  flex: none;
  width: min(14rem, 31svh);
  margin-inline: -0.5rem 1rem;
  border-radius: 50%;
  background: radial-gradient(circle, #0b1838 55%, #0b1838cc 68%, transparent 71%);
  transition: scale 0.4s cubic-bezier(0.2, 1.6, 0.4, 1);
}
.me:hover {
  scale: 1.05;
}
.me:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 6px;
}
.me :deep(.loop) {
  transition: stroke-dashoffset 1.9s cubic-bezier(0.4, 0, 0.2, 1);
}
.chip {
  position: absolute;
  left: 50%;
  bottom: -0.35rem;
  translate: -50% 0;
  padding: 0.4rem 1rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 650;
  white-space: nowrap;
  color: #1a0d02;
  background: #ff9a55;
  box-shadow: 0 0 1.6rem #ff8a3d90;
}
.talk {
  max-width: 27rem;
  padding: 1.4rem 1.6rem;
}
@media (max-width: 639px) {
  .end {
    flex-direction: column;
    gap: 0;
    padding: 0.75rem 0.75rem 1.25rem;
  }
  .host {
    height: 9.5rem;
  }
  .me {
    width: 7.5rem;
    margin-inline: 0.25rem;
  }
  .chip {
    font-size: 0.75rem;
    padding: 0.25rem 0.75rem;
  }
  .both {
    margin-bottom: 0.5rem;
  }
  .talk {
    padding: 1.1rem 1.2rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .me,
  .me :deep(.loop) {
    transition: none;
  }
}
</style>
