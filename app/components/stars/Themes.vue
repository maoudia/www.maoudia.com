<script setup lang="ts">
// Every theme with its weight, and the projects everybody knows.
defineProps<{ themes: ReturnType<typeof countThemes> }>()
const emit = defineEmits<{ open: [theme: ThemeId] }>()
const { lang } = useSite()
const texts = computed(() => starsText[lang.value])
</script>

<template>
  <ul class="themes" :aria-label="texts.themes">
    <li v-for="one in themes" :key="one.id">
      <button type="button" class="pane r-pane theme" @click="emit('open', one.id)">
        <span class="head"
          ><AppIcon
            :blip="{ name: { en: '', fr: '' }, icon: starThemes[one.id].icon }"
            class="big"
            :style="themeTone(one.id)"
          /><small aria-hidden="true">{{ one.sum.toLocaleString(texts.locale) }}</small></span
        >
        <span class="sr-only">{{ starThemes[one.id][lang] }}, {{ texts.found(one.sum) }}</span
        ><b class="display" aria-hidden="true">{{ starThemes[one.id][lang] }}</b>
        <span class="known" aria-hidden="true"
          ><span v-for="project in one.known" :key="project.name"
            ><i>{{ project.name }}</i
            ><em><UIcon name="i-lucide-star" />{{ shortCount(project.stars, texts.locale) }}</em></span
          ></span
        >
      </button>
    </li>
  </ul>
</template>

<style scoped>
.big {
  --size: 3.25rem;
}
.big :deep(.glyph) {
  font-size: 1.6rem;
}
/* Many panes on one page: the blur behind each would make the scroll heavy. */
.theme {
  --bg: color-mix(in oklab, var(--tint) 82%, transparent);
  backdrop-filter: none;
  color: var(--ui-text);
  transition: translate 0.3s cubic-bezier(0.2, 1.2, 0.4, 1);
}
.theme:hover {
  translate: 0 -4px;
}
.themes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}
.themes li {
  display: grid;
  min-width: 0;
}
.theme {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  min-width: 0;
  padding: 1.25rem;
  text-align: left;
  cursor: pointer;
}
.theme > b {
  font-size: 1.3rem;
  line-height: 1.15;
}
.head {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  min-width: 0;
}
.theme .head {
  justify-content: space-between;
  align-items: flex-start;
}
.theme .head small {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
}
.known {
  display: grid;
  gap: 0.35rem;
  margin-top: auto;
  padding-top: 0.8rem;
  border-top: 1px solid var(--ui-border);
  font-size: 0.875rem;
  color: var(--ui-text-toned);
}
.known > span {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  min-width: 0;
}
.known i {
  overflow: hidden;
  font-style: normal;
  text-overflow: ellipsis;
  white-space: nowrap;
}
em {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.25rem;
  font-style: normal;
}
em .iconify {
  width: 0.85em;
  height: 0.85em;
  color: var(--person);
}
.theme:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .theme {
    transition: none;
  }
}
@media (max-width: 639px) {
  .themes {
    grid-template-columns: 1fr 1fr;
    gap: 0.7rem;
  }
  .theme {
    gap: 0.6rem;
    padding: 0.95rem;
  }
  .theme > b {
    font-size: 1.05rem;
    overflow-wrap: anywhere;
  }
  .known {
    display: none;
  }
}
</style>
