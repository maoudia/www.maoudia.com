<script setup lang="ts">
const { lang, t } = useSite()
const { look, night } = useLook()
const box = useTemplateRef('box')
/** The comments live in a frame of giscus.app. It accepts a style sheet as an address, so the look of the site travels in the address itself. */
function theme() {
  const css = getComputedStyle(document.documentElement)
  const hex = (name: string) => `#${cssHex(name)}`
  // On opaque colors only: these variables are transparent on the page.
  const text = hex('--ui-text-highlighted')
  const soft = hex('--ui-text-toned')
  const card = hex('--ui-bg')
  const inset = hex('--ui-bg-muted')
  const line = hex('--ui-bg-accented')
  const link = hex('--ui-primary')
  const colors = {
    'fg-default': text,
    'fg-muted': soft,
    'fg-subtle': soft,
    'canvas-default': card,
    'canvas-overlay': card,
    'canvas-inset': inset,
    'canvas-subtle': inset,
    'border-default': line,
    'border-muted': line,
    'accent-fg': link,
    'accent-emphasis': link,
    'accent-muted': link,
    'accent-subtle': inset,
    'btn-text': text,
    'btn-bg': card,
    'btn-border': line,
    'btn-hover-bg': inset,
    'btn-hover-border': line,
    'btn-active-bg': inset,
    'btn-selected-bg': inset,
    'btn-primary-text': card,
    'btn-primary-bg': text,
    'btn-primary-border': text,
    'btn-primary-hover-bg': soft,
    'btn-primary-hover-border': soft,
    'btn-primary-selected-bg': soft,
    'btn-primary-disabled-text': soft,
    'btn-primary-disabled-bg': line,
    'btn-primary-disabled-border': line,
    'segmented-control-bg': inset,
    'segmented-control-button-bg': card,
    'segmented-control-button-selected-border': line,
    'social-reaction-bg-hover': inset,
    'social-reaction-bg-reacted-hover': line,
  }
  const style =
    `@import url(https://giscus.app/themes/${night.value ? 'dark' : 'light'}.css);main{${Object.entries(colors)
      .map(([name, value]) => `--color-${name}:${value}!important`)
      .join(';')};font-family:system-ui,sans-serif}` +
    `.gsc-comment-box,.gsc-comment>:not(.gsc-replies),.gsc-comment-box-textarea{border-radius:18px!important}.btn,.gsc-social-reaction-summary-item,.gsc-reactions-button,.gsc-emoji-button{border-radius:99px!important}.gsc-comment-box-preview,.gsc-comment-box-tabs{border-radius:18px 18px 0 0!important}`
  return `data:text/css,${encodeURIComponent(style)}`
}
onMounted(() => {
  const script = document.createElement('script')
  Object.assign(script, { src: 'https://giscus.app/client.js', async: true, crossOrigin: 'anonymous' })
  Object.assign(script.dataset, {
    repo: 'maoudia/discussions.maoudia.com',
    repoId: 'R_kgDOGX153A',
    category: 'General',
    categoryId: 'DIC_kwDOGX153M4B_2Vz',
    mapping: 'og:title',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'bottom',
    theme: theme(),
    lang: lang.value,
    loading: 'lazy',
  })
  box.value?.append(script)
})
let later: ReturnType<typeof setTimeout> | undefined
watch(look, () => {
  clearTimeout(later)
  later = setTimeout(
    () =>
      box.value
        ?.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
        ?.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, 'https://giscus.app'),
    300,
  )
})
onBeforeUnmount(() => clearTimeout(later))
</script>

<template>
  <section class="mt-16">
    <h2 class="display mb-6 text-2xl">{{ t.comments }}</h2>
    <div ref="box" class="giscus pane r-pane p-4 sm:p-6" />
  </section>
</template>
