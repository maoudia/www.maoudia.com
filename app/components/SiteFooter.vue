<script setup lang="ts">
const { t, to, lang } = useSite()
const guideHidden = useState('guide-hidden', () => false)
function showGuide() { guideHidden.value = false; try { localStorage.removeItem('guide') } catch { /* Storage can be off. */ } }
const links = computed(() => [
  { label: 'LinkedIn', to: site.linkedin }, { label: 'GitHub', to: site.github },
  { label: t.value.connectNav, to: to('connect/') }, { label: t.value.about, to: to('about/') }, { label: t.value.mind.nav, to: to('mind/') }, { label: t.value.radarNav, to: to('radar/') }, { label: t.value.library.title, to: to('library/') }, { label: t.value.gists, to: to('gists/') }, { label: t.value.uses, to: to('uses/') }, { label: t.value.homelab, to: '/homelab/' },
  { label: 'RSS', to: lang.value === 'fr' ? '/fr/index.xml' : '/index.xml', external: true }, { label: 'llms.txt', to: '/llms.txt', external: true },
])
</script>

<template>
  <footer class="mt-10">
    <UContainer class="pane pane-thick dock-width mb-4 flex flex-col gap-10 rounded-[calc(var(--round)*2.4rem)] py-12 lg:flex-row lg:items-end lg:justify-between">
      <div class="max-w-md">
        <p class="display text-3xl text-balance">{{ t.ctaTitle }}</p>
        <p class="mt-2 text-muted">{{ t.ctaText }}</p>
        <UButton :to="to('hello/')" :label="t.contact" color="neutral" size="lg" trailing-icon="i-lucide-arrow-right" class="mt-5" />
      </div>
      <div class="lg:text-right">
        <ul class="flex flex-wrap gap-x-5 gap-y-2 lg:justify-end">
          <li v-for="link in links" :key="link.label"><ULink :to="link.to" :external="link.external" class="text-sm text-muted hover:text-highlighted">{{ link.label }}</ULink></li>
          <li v-if="guideHidden"><button type="button" class="cursor-pointer text-sm text-muted hover:text-highlighted" @click="showGuide">{{ t.guide.show }}</button></li>
        </ul>
        <p class="mt-4 text-sm text-muted">© 2026 Moncef Aoudia. <ULink to="https://creativecommons.org/licenses/by-sa/4.0/" class="underline underline-offset-4">{{ t.license }}</ULink></p>
      </div>
    </UContainer>
  </footer>
</template>
