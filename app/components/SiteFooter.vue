<script setup lang="ts">
const { t, to, lang } = useSite()
const guideHidden = useState('guide-hidden', () => false)
function showGuide() { guideHidden.value = false; try { localStorage.removeItem('guide') } catch { /* Storage can be off. */ } }
const links = computed(() => [
  { label: 'LinkedIn', icon: 'i-simple-icons-linkedin', to: site.linkedin }, { label: 'GitHub', icon: 'i-simple-icons-github', to: site.github },
  { label: 'RSS', icon: 'i-lucide-rss', to: lang.value === 'fr' ? '/fr/index.xml' : '/index.xml', external: true }, { label: 'llms.txt', icon: 'i-lucide-bot', to: '/llms.txt', external: true },
  { label: lang.value === 'fr' ? 'Charte graphique' : 'Brand kit', icon: 'i-lucide-palette', to: to('brand/') },
  { label: t.value.license, icon: 'i-simple-icons-creativecommons', to: 'https://creativecommons.org/licenses/by-sa/4.0/' },
])
</script>

<template>
  <footer class="mt-10 max-lg:pb-20">
    <UContainer class="pane pane-thick dock-width mb-4 flex flex-col gap-10 rounded-(--r) py-12 lg:flex-row lg:items-end lg:justify-between">
      <div class="max-w-md">
        <p class="display text-3xl text-balance">{{ t.ctaTitle }}</p>
        <p class="mt-2 text-muted">{{ t.ctaText }}</p>
        <UButton :to="to('hello/')" :label="t.contact" color="neutral" size="lg" trailing-icon="i-lucide-arrow-right" class="mt-5" />
      </div>
      <div class="lg:text-right">
        <ul class="-mx-2.5 flex flex-wrap gap-1 lg:justify-end">
          <li v-for="link in links" :key="link.label"><UTooltip :text="link.label"><UButton :to="link.to" :external="link.external" :icon="link.icon" :aria-label="link.label" color="neutral" variant="ghost" size="xl" /></UTooltip></li>
          <li v-if="guideHidden"><UTooltip :text="t.guide.show"><UButton icon="i-lucide-eye" :aria-label="t.guide.show" color="neutral" variant="ghost" size="xl" @click="showGuide" /></UTooltip></li>
        </ul>
        <p class="mt-3 text-sm text-muted">© 2026 Moncef AOUDIA</p>
      </div>
    </UContainer>
  </footer>
</template>
