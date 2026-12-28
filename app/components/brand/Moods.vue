<script setup lang="ts">
// The face of Symbiose on the drawing.
import { moods, type Banner } from '~/brand/model'

const chosen = defineModel<Banner['mood']>({ required: true })
const { lang } = useSite()
const nameOf = (mood: string) => brand.assistant.find((picture) => picture.file.includes(`/${mood}.`))!.name[lang.value]
</script>

<template>
  <section class="pane r-pane card">
    <h3>{{ studioText[lang].mood }}</h3>
    <div class="moods">
      <button
        v-for="mood in moods"
        :key="mood"
        type="button"
        class="mood"
        :class="chosen === mood && 'chosen'"
        :aria-pressed="chosen === mood"
        :aria-label="nameOf(mood)"
        @click="chosen = mood"
      >
        <img :src="`/images/brand/assistant/${mood}.webp`" alt="" width="360" height="403" loading="lazy" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.moods {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.4rem;
}
@media (max-width: 479px) {
  .moods {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.mood {
  padding: 0.5rem;
  border-radius: var(--r-in);
  cursor: pointer;
}
.mood img {
  width: 100%;
  height: auto;
  transition: scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1);
}
.mood:hover img {
  scale: 1.1;
}
.mood:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
</style>
