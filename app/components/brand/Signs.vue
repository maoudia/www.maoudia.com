<script setup lang="ts">
// The sign to edit: one of the brand that is chosen.
import type { Owner } from '~/brand/bundle'
import { signsOf } from '~/brand/choices'

const props = defineProps<{ owner: Owner }>()
const chosen = defineModel<string>({ required: true })
const { lang } = useSite()
const list = computed(() => signsOf(props.owner))
</script>

<template>
  <section>
    <h3>{{ editorText[lang].pickSign }}</h3>
    <div class="signs">
      <button
        v-for="sign in list"
        :key="sign.file"
        type="button"
        :aria-pressed="chosen === sign.file"
        @click="chosen = sign.file"
      >
        <i><img :src="sign.see ?? sign.file" alt="" loading="lazy" /></i>{{ sign.name[lang] }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.signs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
  gap: 0.9rem;
}
button {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-toned);
  cursor: pointer;
}
i {
  display: grid;
  place-items: center;
  height: 5.5rem;
  margin-bottom: 0.4rem;
  padding: 0.75rem;
  border-radius: 1rem;
  /* A middle tone: the white signs are seen on it, and the dark ones too. */
  background: #94a3b8;
}
img {
  max-width: 100%;
  max-height: 4rem;
}
button[aria-pressed='true'] {
  color: var(--ui-text-highlighted);
}
button[aria-pressed='true'] i,
button:focus-visible i {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
button:focus-visible {
  outline: none;
}
</style>
