<script setup lang="ts">
const { lang, t, to } = useSite()
useHead({ title: () => t.value.notFound, htmlAttrs: { lang } })
</script>

<template>
  <UApp>
    <SiteHeader />
    <UMain class="grid place-items-center">
      <UEmpty icon="i-lucide-map-pin-off" size="xl" variant="naked" :title="t.notFound" :description="t.notFoundText"
        :actions="[{ label: t.home, color: 'neutral', onClick: () => clearError({ redirect: to() }) }, { label: t.nav.blog, color: 'neutral', variant: 'outline', onClick: () => clearError({ redirect: to('blog/') }) }]" />
    </UMain>
    <SiteFooter />
  </UApp>
</template>
