<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'
const { lang, t } = useSite()
const agent = useState('agent', () => false)
// The companion comes once the page is ready. A slow phone that draws all the time is never idle: it does not wait more than four seconds.
const idle = ref(false)
onMounted(() => {
  const wake = () => {
    idle.value = true
  }
  onNuxtReady(wake)
  setTimeout(wake, 4000)
})
const tour = useState('tour', () => false)
const show = useState('show', () => false)
// The chosen look is on the page before the first paint. Only the server writes the default one: in the browser it would come back on every new page.
if (import.meta.server)
  useHead({
    script: [
      { innerHTML: homeLanguageScript, tagPosition: 'head', tagPriority: 'critical' },
      { innerHTML: lookScript, tagPosition: 'head', tagPriority: 'critical' },
    ],
    htmlAttrs: { class: 'light', 'data-material': 'glass' },
  })
</script>

<template>
  <UApp :locale="lang === 'fr' ? fr : en">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:z-100 focus:m-2 focus:rounded-lg focus:bg-default focus:px-4 focus:py-2"
      >{{ t.skip }}</a
    >
    <div class="sky" aria-hidden="true"><i /><i /><i /></div>
    <SiteHeader />
    <UMain id="main">
      <LazyAgentView v-if="agent" />
      <div v-show="!agent"><NuxtPage /></div>
    </UMain>
    <SiteFooter />
    <PageDock />
    <ToTop v-if="idle" />
    <LazyHoverName v-if="idle" />
    <LazyAgentTour v-if="tour" />
    <LazyFusionShow v-if="show" />
    <LazySiteGuide v-if="idle" />
  </UApp>
</template>
