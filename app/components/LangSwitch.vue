<script setup lang="ts">
// The two languages, as the switch between a person and an agent.
const props = defineProps<{ /** Only the flags. */ short?: boolean }>()
const { lang } = useSite()
const other = useState<string>('other', () => '/fr/')
const route = useRoute()
const langs = [{ code: 'fr', name: 'Français' }, { code: 'en', name: 'English' }] as const
</script>

<template>
  <nav class="seg toggle" :class="lang === 'en' && 'second'" :aria-label="lang === 'fr' ? 'Langue' : 'Language'">
    <NuxtLink v-for="one in langs" :key="one.code" :to="one.code === lang ? route.path : other" :lang="one.code" :hreflang="one.code" :aria-current="one.code === lang ? 'true' : undefined" :aria-label="`${one.code.toUpperCase()}, ${one.name}`">
      <svg viewBox="0 0 20 20" aria-hidden="true" class="size-4 shrink-0"><clipPath :id="`flag-${one.code}`"><circle cx="10" cy="10" r="10" /></clipPath>
        <g :clip-path="`url(#flag-${one.code})`"><template v-if="one.code === 'fr'"><path fill="#fff" d="M0 0h20v20H0z" /><path fill="#1d4ed8" d="M0 0h7v20H0z" /><path fill="#e11d2e" d="M13 0h7v20h-7z" /></template><template v-else><path fill="#1e3a8a" d="M0 0h20v20H0z" /><path stroke="#fff" stroke-width="4" d="m0 0 20 20M20 0 0 20" /><path stroke="#e11d2e" stroke-width="1.6" d="m0 0 20 20M20 0 0 20" /><path stroke="#fff" stroke-width="6.5" d="M10 0v20M0 10h20" /><path stroke="#e11d2e" stroke-width="3.6" d="M10 0v20M0 10h20" /></template></g>
      </svg><span :class="props.short ? 'sr-only' : 'max-sm:sr-only'">{{ one.code.toUpperCase() }}</span>
    </NuxtLink>
  </nav>
</template>
