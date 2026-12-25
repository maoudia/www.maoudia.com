<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale'
const { lang, t } = useSite()
const agent = useState('agent', () => false)
const tour = useState('tour', () => false)
</script>

<template>
  <UApp :locale="lang === 'fr' ? fr : en">
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:z-100 focus:m-2 focus:rounded-lg focus:bg-default focus:px-4 focus:py-2">{{ t.skip }}</a>
    <SiteHeader />
    <UMain id="main">
      <LazyAgentView v-if="agent" />
      <div v-show="!agent"><NuxtPage /></div>
    </UMain>
    <SiteFooter />
    <LazyAgentTour v-if="tour" />
  </UApp>
</template>
