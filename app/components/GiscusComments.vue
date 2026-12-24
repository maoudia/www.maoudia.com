<script setup lang="ts">
const { lang, t } = useSite()
const mode = useColorMode()
const box = useTemplateRef('box')
const theme = () => mode.value === 'dark' ? 'dark' : 'light'
onMounted(() => {
  const script = document.createElement('script')
  Object.assign(script, { src: 'https://giscus.app/client.js', async: true, crossOrigin: 'anonymous' })
  Object.assign(script.dataset, {
    repo: 'maoudia/discussions.maoudia.com', repoId: 'R_kgDOGX153A', category: 'General', categoryId: 'DIC_kwDOGX153M4B_2Vz',
    mapping: 'og:title', reactionsEnabled: '1', emitMetadata: '0', inputPosition: 'bottom', theme: theme(), lang: lang.value, loading: 'lazy',
  })
  box.value?.append(script)
})
watch(() => mode.value, () => box.value?.querySelector<HTMLIFrameElement>('iframe.giscus-frame')?.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, 'https://giscus.app'))
</script>

<template>
  <section class="mt-16"><h2 class="mb-6 text-2xl font-semibold tracking-tight text-highlighted">{{ t.comments }}</h2><div ref="box" class="giscus" /></section>
</template>
