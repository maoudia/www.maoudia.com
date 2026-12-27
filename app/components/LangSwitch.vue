<script setup lang="ts">
// The two languages, as the switch between a person and an agent. In the settings it is a choice among others, not a second menu of the page.
const props = defineProps<{ /** Only the flags. */ short?: boolean; /** The whole names. */ named?: boolean }>()
const { lang } = useSite()
const other = useState<string>('other', () => '/fr/')
const route = useRoute()
const langs = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
] as const
</script>

<template>
  <component
    :is="props.named ? 'div' : 'nav'"
    :role="props.named ? 'group' : undefined"
    class="seg toggle"
    :class="lang === 'en' && 'second'"
    :aria-label="lang === 'fr' ? 'Langue' : 'Language'"
  >
    <NuxtLink
      v-for="one in langs"
      :key="one.code"
      :to="one.code === lang ? route.path : other"
      :lang="one.code"
      :hreflang="one.code"
      :data-hint="one.code"
      :aria-current="one.code === lang ? 'true' : undefined"
      :aria-label="`${one.code.toUpperCase()}, ${one.name}`"
    >
      <LangFlag :code="one.code" class="size-4" /><span
        :class="props.short ? 'sr-only' : !props.named && 'max-sm:sr-only'"
        >{{ props.named ? one.name : one.code.toUpperCase() }}</span
      >
    </NuxtLink>
  </component>
</template>
