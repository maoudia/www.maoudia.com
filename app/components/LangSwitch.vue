<script setup lang="ts">
// The two languages, as the switch between a person and an agent. In the settings it is a choice among others, not a second menu of the page.
const props = defineProps<{ /** Only the flags. */ short?: boolean; /** The whole names. */ named?: boolean }>()
const { lang } = useSite()
const other = useState<string>('other', () => '/fr/')
// The header is written before the page names its translation: it starts with the other home page, and takes the address once mounted.
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const otherHome = computed(() => (lang.value === 'fr' ? '/' : '/fr/'))
const target = computed(() => (mounted.value ? other.value : otherHome.value))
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
      :to="one.code === lang ? route.path : target"
      :lang="one.code"
      :hreflang="one.code"
      :data-hint="one.code"
      :aria-current="one.code === lang ? 'true' : undefined"
      :aria-label="`${one.code.toUpperCase()}, ${one.name}`"
      @click="saveText(LANG_KEY, one.code)"
    >
      <LangFlag :code="one.code" class="size-4" /><span
        :class="props.short ? 'sr-only' : !props.named && 'max-sm:sr-only'"
        >{{ props.named ? one.name : one.code.toUpperCase() }}</span
      >
    </NuxtLink>
  </component>
</template>
