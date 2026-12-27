<script setup lang="ts">
const { t, to, lang } = useSite()
// Always the same place to call Symbiose, or to send it to sleep.
const shy = useState('guide-hidden', () => false)
const asleep = useState('guide-asleep', () => false)
const nap = useState('guide-nap', () => false)
const there = computed(() => !shy.value && !asleep.value)
function call() {
  if (there.value) nap.value = true
  else shy.value = asleep.value = false
}
const links = computed(() => [
  { label: 'LinkedIn', icon: 'i-simple-icons-linkedin', to: site.linkedin },
  { label: 'GitHub', icon: 'i-simple-icons-github', to: site.github },
  { label: 'RSS', icon: 'i-lucide-rss', to: lang.value === 'fr' ? '/fr/index.xml' : '/index.xml', external: true },
  { label: 'llms.txt', icon: 'i-lucide-bot', to: '/llms.txt', external: true },
  { label: lang.value === 'fr' ? 'Charte graphique' : 'Brand kit', icon: 'i-lucide-palette', to: to('brand/') },
  {
    label: t.value.license,
    icon: 'i-simple-icons-creativecommons',
    to: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
])
</script>

<template>
  <footer class="mt-10 max-lg:pb-20">
    <UContainer
      class="pane pane-thick dock-width mb-4 flex flex-col gap-10 rounded-(--r) py-12 lg:flex-row lg:items-end lg:justify-between"
    >
      <div class="max-w-md">
        <p class="display text-3xl text-balance">{{ t.ctaTitle }}</p>
        <p class="mt-2 text-muted">{{ t.ctaText }}</p>
        <UButton
          :to="to('hello/')"
          :label="t.contact"
          color="neutral"
          size="lg"
          trailing-icon="i-lucide-arrow-right"
          class="mt-5"
        />
      </div>
      <div class="lg:text-right">
        <ul class="-mx-2.5 flex flex-wrap gap-1 lg:justify-end">
          <li v-for="link in links" :key="link.label">
            <UButton
              :to="link.to"
              :external="link.external"
              :icon="link.icon"
              :data-hint="link.icon"
              :aria-label="link.label"
              color="neutral"
              variant="ghost"
              size="xl"
            />
          </li>
          <li>
            <UButton
              data-bed
              :data-hint="there ? 'sleep' : 'wake'"
              :aria-label="there ? t.guide.sleep : t.guide.show"
              color="neutral"
              variant="ghost"
              size="xl"
              class="head"
              :class="there && 'there'"
              @click="call"
              ><img src="/images/brand/avatar-small.webp" alt="" width="24" height="27"
            /></UButton>
          </li>
        </ul>
        <p class="mt-3 text-sm text-muted">© 2027 Moncef AOUDIA</p>
      </div>
    </UContainer>
  </footer>
</template>

<style scoped>
.head img {
  height: 1.7rem;
  width: auto;
  filter: grayscale(1) contrast(0.9);
  opacity: 0.75;
  transition:
    filter 0.3s,
    opacity 0.3s,
    scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1);
}
.there img {
  opacity: 1;
  filter: none;
}
.head:is(:hover, :focus-visible) img {
  filter: none;
  opacity: 1;
  scale: 1.15;
}
</style>
