<script setup lang="ts">
// The themes, made from the two palettes, and the background that each one can have.
import { isThemed, themeOf, type Dress } from '~/brand/dress'
import { groundShapes, svgBox, svgUrl } from '~/brand/ground'

const props = defineProps<{ dress: Dress; maidaf: boolean }>()
defineEmits<{ theme: [id: string]; pattern: [pattern: Pattern] }>()
const { lang } = useSite()
const text = computed(() => editorText[lang.value])
const SMALL = { w: 168, h: 96 }
const pictureOf = (theme: Theme, pattern: Pattern) =>
  `url("${svgUrl(svgBox(SMALL, groundShapes(theme, pattern, SMALL)))}")`
const worn = computed(() => (isThemed(props.dress) ? themeOf(props.dress) : undefined))
</script>

<template>
  <section class="pane r-pane card">
    <h3>{{ text.themes }}</h3>
    <div class="swatches">
      <button type="button" class="swatch" :aria-pressed="!worn" @click="$emit('theme', 'own')">
        <i class="own"><UIcon :name="maidaf ? 'i-lucide-palette' : 'i-lucide-sun-moon'" /></i
        >{{ maidaf ? text.ownTint : text.ownTheme }}
      </button>
      <button
        v-for="theme in themes"
        :key="theme.id"
        type="button"
        class="swatch"
        :aria-pressed="worn?.id === theme.id"
        @click="$emit('theme', theme.id)"
      >
        <i aria-hidden="true" :style="{ backgroundImage: pictureOf(theme, dress.pattern), color: theme.ink }"
          >Aa<b :style="{ background: theme.key }" /><b :style="{ background: theme.accent }" /></i
        >{{ theme.name[lang] }}
      </button>
    </div>
    <template v-if="worn">
      <h3 class="mt-6">{{ text.pattern }}</h3>
      <div class="swatches">
        <button
          v-for="pattern in patterns"
          :key="pattern"
          type="button"
          class="swatch"
          :aria-pressed="dress.pattern === pattern"
          @click="$emit('pattern', pattern)"
        >
          <i :style="{ backgroundImage: pictureOf(worn, pattern) }" />{{ text.patterns[pattern] }}
        </button>
      </div>
    </template>
    <p class="mt-4 text-sm text-muted">{{ text.themesNote }}</p>
  </section>
</template>

<style scoped>
.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.25rem, 1fr));
  gap: 0.9rem 0.75rem;
}
.swatch {
  font-size: 0.8125rem;
  font-weight: 600;
  text-align: center;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.swatch i {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  aspect-ratio: 7 / 4;
  margin-bottom: 0.4rem;
  border-radius: 0.9rem;
  background-size: cover;
  font-size: 1.15rem;
  font-style: normal;
  font-weight: 740;
  box-shadow:
    inset 0 0 0 1px #64748b40,
    0 0.5rem 1rem -0.7rem var(--shade);
}
.swatch b {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
}
.swatch .own {
  color: var(--ui-text-highlighted);
  background: linear-gradient(120deg, var(--sky-a), var(--ground), var(--sky-b));
}
.swatch[aria-pressed='true'] {
  color: var(--ui-text-highlighted);
}
.swatch[aria-pressed='true'] i {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
.swatch:focus-visible {
  outline: none;
}
.swatch:focus-visible i {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
</style>
