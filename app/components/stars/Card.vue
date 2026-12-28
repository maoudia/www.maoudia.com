<script setup lang="ts">
// One project. Its logo when the site has it, the icon and the colour of its theme otherwise.
const props = defineProps<{ one: StarCard; /** Chance took it. */ drawn: boolean }>()
const { lang } = useSite()
const texts = computed(() => starsText[lang.value])
const logo = computed(() => logoOf(props.one.title))
const badge = computed(() => ({
  name: { en: props.one.title, fr: props.one.title },
  icon: logo.value ? undefined : starThemes[props.one.shelf.theme].icon,
}))
const followed = computed(() => {
  const { month } = props.one
  return new Date(Math.floor(month / 100), (month % 100) - 1).toLocaleDateString(texts.value.locale, {
    month: 'short',
    year: 'numeric',
  })
})
</script>

<template>
  <a
    :href="`https://github.com/${one.name}`"
    target="_blank"
    rel="noopener"
    class="pane r-pane project"
    :class="drawn && 'drawn'"
  >
    <span class="head"
      ><AppIcon :blip="badge" class="mid" :style="logo ? undefined : themeTone(one.shelf.theme)" /><span class="title"
        ><small>{{ one.owner }}</small
        ><b class="display">{{ one.title }}</b></span
      ><span class="count" :data-hint="texts.stars(shortCount(one.stars, texts.locale))"
        ><UIcon name="i-lucide-star" />{{ shortCount(one.stars, texts.locale) }}</span
      ></span
    >
    <span v-if="drawn" class="note"><UIcon name="i-lucide-dices" />{{ texts.drawn }}</span>
    <span class="about">{{ one.about }}</span>
    <span class="foot"
      ><span v-if="one.language"
        ><i :style="{ background: languageColors[one.language] ?? 'var(--ui-text-muted)' }" />{{ one.language }}</span
      ><span>{{ one.shelf[lang] }}</span
      ><span v-if="one.archived">{{ texts.archived }}</span
      ><time :data-hint="`${texts.followed} ${followed}`">{{ followed }}</time></span
    >
  </a>
</template>

<style scoped>
.mid {
  --size: 2.75rem;
}
.mid :deep(.glyph) {
  font-size: 1.35rem;
}
/* Many panes on one page: the blur behind each would make the scroll heavy. */
.project {
  --bg: color-mix(in oklab, var(--tint) 82%, transparent);
  backdrop-filter: none;
  color: var(--ui-text);
  transition: translate 0.3s cubic-bezier(0.2, 1.2, 0.4, 1);
}
.project:hover {
  translate: 0 -4px;
}
.head {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  min-width: 0;
}
.count {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.25rem;
  font-style: normal;
}
.count .iconify {
  width: 0.85em;
  height: 0.85em;
  color: var(--person);
}
.project {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;
  padding: 1.2rem;
}
.title {
  flex: 1;
  min-width: 0;
}
.title small {
  display: block;
  overflow: hidden;
  font-size: 0.8125rem;
  line-height: 1.3;
  color: var(--ui-text-toned);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.title b {
  display: block;
  overflow: hidden;
  font-size: 1.125rem;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.count {
  align-self: flex-start;
  font-size: 0.875rem;
  font-weight: 650;
  color: var(--ui-text-highlighted);
}
.about {
  display: -webkit-box;
  overflow: hidden;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--ui-text);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
.foot {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 0.9rem;
  margin-top: auto;
  font-size: 0.8125rem;
  color: var(--ui-text-toned);
}
.foot span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.foot i {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #0000001f;
}
.foot time {
  margin-left: auto;
}
.drawn {
  outline: 2.5px solid var(--person);
  outline-offset: 3px;
}
.note {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8125rem;
  font-weight: 640;
  color: var(--ui-text-highlighted);
}
.project:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .project {
    transition: none;
  }
}
</style>
