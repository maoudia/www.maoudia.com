<script setup lang="ts">
// The themes, made from the two palettes, and the background that each one can have.
import { isColor, isThemed, themeOf, type Dress } from '~/brand/dress'
import { groundShapes, svgBox, svgUrl } from '~/brand/ground'

const props = defineProps<{ dress: Dress; own: { name: string; icon: string } }>()
const emit = defineEmits<{ theme: [id: string]; pattern: [pattern: Pattern] }>()
const { lang } = useSite()
const text = computed(() => editorText[lang.value])
const SMALL = { w: 168, h: 96 }
const pictureOf = (theme: Theme, pattern: Pattern) =>
  `url("${svgUrl(svgBox(SMALL, groundShapes(theme, pattern, SMALL)))}")`
/** The colour of the person, when it is the theme. */
const colored = computed(() => (isColor(props.dress.theme) ? props.dress.theme : ''))
const takeColor = (event: Event) => emit('theme', (event.target as HTMLInputElement).value)
const groups = computed(() => [
  { name: text.value.lights, list: themes.filter(({ dark, path }) => !path && !dark) },
  { name: text.value.darks, list: themes.filter(({ dark, path }) => !path && dark) },
  { name: text.value.path, list: themes.filter(({ path }) => path) },
])
const worn = computed(() => (isThemed(props.dress) ? themeOf(props.dress) : undefined))
/** A theme is shown with the background it comes with, or with the one that was chosen for it. */
const patternOf = (theme: Theme) => (worn.value?.id === theme.id ? props.dress.pattern : theme.pattern)
</script>

<template>
  <section class="pane r-pane card">
    <h3 class="mb-3">{{ text.themes }}</h3>
    <div class="groups">
      <div v-for="group in groups" :key="group.name">
        <h4>{{ group.name }}</h4>
        <div class="swatches">
          <button
            v-for="theme in group.list"
            :key="theme.id"
            type="button"
            class="swatch"
            :aria-pressed="worn?.id === theme.id"
            @click="$emit('theme', theme.id)"
          >
            <i aria-hidden="true" :style="{ backgroundImage: pictureOf(theme, patternOf(theme)), color: theme.ink }"
              >Aa<b :style="{ background: theme.key }" /></i
            >{{ theme.name[lang] }}
          </button>
        </div>
      </div>
      <div>
        <h4>{{ text.yours }}</h4>
        <div class="swatches">
          <button type="button" class="swatch" :aria-pressed="!worn" @click="$emit('theme', 'own')">
            <i class="own"><UIcon :name="own.icon" /></i>{{ own.name }}
          </button>
          <label class="swatch wheel" :class="colored && 'on'"
            ><i
              ><UIcon name="i-lucide-pipette" /><input
                type="color"
                :value="colored || '#7c3aed'"
                @click="takeColor"
                @input="takeColor" /></i
            >{{ text.customTheme }}</label
          >
        </div>
      </div>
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
.groups {
  display: grid;
  gap: 1.1rem 2rem;
}
@media (min-width: 64rem) {
  .groups {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
  .groups > * {
    grid-column: span 6;
  }
  .groups > :nth-child(3) {
    grid-column: span 8;
  }
  .groups > :nth-child(4) {
    grid-column: span 4;
  }
}
.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.5rem, 1fr));
  gap: 0.9rem 0.75rem;
}
h4 {
  margin: 0 0 0.6rem;
  font-size: 0.8125rem;
  color: var(--ui-text-muted);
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
  width: 1.5rem;
  height: 0.7rem;
  border-radius: 99px;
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
.wheel i {
  position: relative;
  overflow: hidden;
  color: #fff;
  background: conic-gradient(from 90deg, #c2410c, #a16207, #15803d, #1d4ed8, #7c3aed, #c2410c);
}
.wheel input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.wheel.on {
  color: var(--ui-text-highlighted);
}
.wheel.on i,
.wheel:focus-within i {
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
