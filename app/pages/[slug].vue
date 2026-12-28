<script setup lang="ts">
const { t } = useSite()
const path = useRoute().path.replace(/\/+$/, '')
const { data: page } = await useAsyncData(path, () =>
  queryCollection('content').path(path).select('title', 'description', 'translation', 'body').first(),
)
if (!page.value) throw createError({ statusCode: 404, fatal: true })
usePageSeo({
  title: page.value.title,
  description: page.value.description,
  other: page.value.translation,
  markdown: true,
})
/** This page has a title and a width of its own. */
const whole = path.endsWith('/work-with-me')
const forAgent = /\/(agents|connect|experience|software-factory)$/.test(path)
/** Pages made of scenes take the whole width. */
const wide = /\/(uses|brand|stars)$/.test(path)
const toc = page.value.body.toc?.links?.length && !wide
/** The logos further down are not loaded yet: the PDF needs them. */
async function print() {
  const all = [...document.querySelectorAll<HTMLImageElement>('main img')]
  for (const image of all) image.loading = 'eager'
  await Promise.race([
    Promise.allSettled(all.map((image) => image.decode())),
    new Promise((done) => setTimeout(done, 4000)),
  ])
  window.print()
}
/** Cards and scenes bring their own surfaces. A text is read on a sheet. */
function frameOf() {
  if (whole) return 'pt-8 lg:pt-14'
  if (/\/(projects|gists|radar|mind|uses|brand|stars)$/.test(path)) return 'pt-6'
  return 'sheet pane r-pane mt-8 px-5 pt-2 pb-10 sm:px-10 lg:max-w-[52rem]'
}
const frame = frameOf()
</script>

<template>
  <UContainer v-if="page" class="pb-24">
    <p class="hidden text-lg font-semibold print:block">Moncef AOUDIA, www.maoudia.com</p>
    <UPageHeader
      v-if="!whole"
      :title="page.title"
      :description="page.description"
      :ui="{
        title: 'display text-5xl sm:text-6xl',
        root: 'border-0 pb-2',
        description: 'max-w-2xl text-lg text-toned',
      }"
    >
      <div v-if="forAgent" class="mt-6 flex flex-wrap gap-3 print:hidden">
        <ForAgent /><UButton
          v-if="path.endsWith('experience')"
          :label="t.print"
          icon="i-lucide-printer"
          color="neutral"
          variant="outline"
          @click="print"
        />
      </div>
    </UPageHeader>
    <CareerGames v-if="path.endsWith('experience')" class="mt-10" />
    <Portrait v-if="path.endsWith('about')" class="mt-8 h-112 lg:max-w-[52rem]" />
    <div class="grid gap-x-14" :class="toc ? 'lg:grid-cols-[minmax(0,1fr)_16rem]' : ''">
      <UContentToc v-if="toc" :links="page.body.toc!.links" :title="t.toc" highlight class="lg:order-2 print:hidden" />
      <ContentRenderer :value="page" class="article min-w-0" :class="frame" />
    </div>
  </UContainer>
</template>
