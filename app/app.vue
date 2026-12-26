<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'
const { lang, t } = useSite()
const agent = useState('agent', () => false)
// The companion comes once the page is ready.
const idle = ref(false)
onMounted(() => onNuxtReady(() => { idle.value = true }))
const tour = useState('tour', () => false), show = useState('show', () => false)
// The chosen look is on the page before the first paint.
useHead({ script: [{ innerHTML: lookScript, tagPosition: 'head', tagPriority: 'critical' }], htmlAttrs: { 'class': 'light', 'data-material': 'glass' } })
</script>

<template>
  <UApp :locale="lang === 'fr' ? fr : en">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:z-100 focus:m-2 focus:rounded-lg focus:bg-default focus:px-4 focus:py-2">{{ t.skip }}</a>
    <div class="sky" aria-hidden="true"><i /><i /><i /></div>
    <SiteHeader />
    <UMain id="main">
      <LazyAgentView v-if="agent" />
      <div v-show="!agent"><NuxtPage /></div>
    </UMain>
    <SiteFooter />
    <PageDock />
    <LazyAgentTour v-if="tour" />
    <LazyFusionShow v-if="show" />
    <LazySiteGuide v-if="idle" />
  </UApp>
</template>
