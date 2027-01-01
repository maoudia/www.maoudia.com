<script setup lang="ts">
const { t } = useSite()
const links = [site.url, site.linkedin, site.github].map((to) => ({ to, text: to.replace(/^https:\/\/(www\.)?/, '') }))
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
const wide = /\/(uses|brand|stars|made-to-measure)$/.test(path)
/** On paper, the career is a CV. */
const cv = path.endsWith('/experience')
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
  if (/\/(projects|gists|radar|mind|uses|brand|stars|recommendations|made-to-measure)$/.test(path)) return 'pt-6'
  return 'sheet pane r-pane mt-8 px-5 pt-2 pb-10 sm:px-10 lg:max-w-[52rem]'
}
const frame = frameOf()
</script>

<template>
  <UContainer v-if="page" class="pb-24" :class="cv && 'cv'">
    <header v-if="cv" class="cv-head hidden">
      <img src="/images/avatar.webp" alt="" width="96" height="96" />
      <div>
        <p class="name">Moncef AOUDIA</p>
        <p class="what">{{ t.tagline }}</p>
      </div>
      <address>
        <a :href="contact">{{ site.email }}</a>
        <a v-for="link in links" :key="link.to" :href="link.to">{{ link.text }}</a>
        <span>Lille, France</span>
      </address>
    </header>
    <p v-else class="hidden text-lg font-semibold print:block">Moncef AOUDIA, www.maoudia.com</p>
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
      <UContentToc
        v-if="toc"
        :links="page.body.toc!.links"
        :title="t.toc"
        :aria-label="t.toc"
        highlight
        class="lg:order-2 print:hidden"
      />
      <ContentRenderer :value="page" class="article min-w-0" :class="frame" />
    </div>
  </UContainer>
</template>

<style scoped>
/* The career on paper: a CV, black on white, without the things that only make sense on a screen. */
@media print {
  .cv {
    --ui-bg: #fff;
    --ui-text: #222;
    --ui-text-toned: #333;
    --ui-text-muted: #555;
    --ui-text-highlighted: #000;
    --ui-primary: #1d3fbf;
    --ui-border: #ccc;
    max-width: none;
    padding: 0;
    color: var(--ui-text);
    font-size: 9pt;
    line-height: 1.4;
  }
  .cv-head {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-bottom: 0.6rem;
    border-bottom: 2px solid #000;
  }
  .cv-head img {
    width: 4.5rem;
    height: 4.5rem;
    border-radius: 50%;
    object-fit: cover;
  }
  .cv-head .name {
    font-size: 20pt;
    font-weight: 760;
    line-height: 1.1;
  }
  .cv-head .what {
    font-size: 10.5pt;
  }
  .cv-head address {
    display: grid;
    margin-inline-start: auto;
    font-style: normal;
    font-size: 8.5pt;
    text-align: end;
  }
  /* The name is above: the title of the page goes, its summary stays. */
  .cv :deep([data-slot='root']) {
    padding-block: 0.5rem 0;
  }
  .cv :deep([data-slot='title']) {
    display: none;
  }
  .cv :deep([data-slot='description']) {
    max-width: none;
    margin: 0;
    font-size: 10pt;
    font-weight: 600;
  }
  .cv :deep(.article) {
    max-width: none;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .cv :deep(.article :is(p, li)) {
    margin-block: 0.15rem;
    font-size: 9pt;
    line-height: 1.4;
  }
  .cv :deep(.article > ul) {
    columns: 2;
    column-gap: 1.5rem;
  }
  .cv :deep(.article h2) {
    margin: 0.8rem 0 0.4rem;
    padding-bottom: 0.15rem;
    border-bottom: 1px solid #000;
    font-size: 11pt;
    break-after: avoid;
  }
  .cv :deep(a) {
    color: inherit;
    text-decoration: none;
  }
  /* One role: when and what on the left, the rest beside it. */
  .cv :deep(.role) {
    grid-template-columns: 6.5rem minmax(0, 1fr);
    gap: 0 0.8rem;
    padding: 0 0 0.6rem;
  }
  .cv :deep(.role::before),
  .cv :deep(.role::after),
  .cv :deep(.brings),
  .cv :deep(.mark),
  .cv :deep(.app-icon),
  /* My own products: what they are and what they are made with. */
  .cv :deep(.own ul:not(.stack)),
  .cv :deep(.own p:has(a)) {
    display: none;
  }
  .cv :deep(.role p),
  .cv :deep(.role ul) {
    margin-block: 0.15rem 0;
  }
  .cv :deep(.role li) {
    margin-block: 0;
  }
  /* Tight letters glue the words for the tools that read a PDF. */
  .cv :deep(:is(h2, h3, .display)) {
    letter-spacing: normal;
    break-after: avoid;
  }
  .cv :deep(.role h3) {
    font-size: 10.5pt;
  }
  .cv :deep(.role :is(h3, .when) + p) {
    margin: 0;
  }
  .cv :deep(.stack) {
    display: block;
    margin-top: 0.2rem;
    color: var(--ui-text-muted);
  }
  .cv :deep(.stack li) {
    display: inline;
  }
  .cv :deep(.stack li:not(:last-child))::after {
    content: ' · ';
  }
  .cv :deep(.stack .tag) {
    display: inline;
    padding: 0;
    background: none;
    box-shadow: none;
    color: inherit;
    font-size: 8pt;
    font-weight: 400;
  }
  .cv :deep(.stack img) {
    display: none;
  }
  /* Projects, certifications, education and languages: short lists, without their cards. */
  .cv :deep(:is(.project, .cert, .well)) {
    display: block;
    padding: 0;
    background: none;
    box-shadow: none;
    break-inside: avoid;
  }
  .cv :deep(:is(.project, .cert, .well) :is(img, svg, .iconify, ul)),
  .cv :deep(.project > :first-child:not(.min-w-0)),
  .cv :deep(.well > :first-child:not(div:last-child)),
  .cv :deep(.project.own),
  .cv :deep(h3:has(+ ul .project.own)) {
    display: none;
  }
  .cv :deep(.not-prose:has(.cert, .project, .well)),
  .cv :deep(.not-prose:is(:has(.cert), :has(.project), :has(.well))) {
    margin: 0;
  }
  .cv :deep(ul:has(> li > .cert)) {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.25rem 1rem;
    margin: 0;
  }
  .cv :deep(.article p:has(+ ul > li > .cert)) {
    display: none;
  }
  .cv :deep(ul:has(> li.project)),
  .cv :deep(ul:has(> li > .app-icon)),
  .cv :deep(ul:has(> li > div > p)) {
    gap: 0.25rem 1rem;
    margin: 0;
  }
  .cv :deep(.well p) {
    display: inline;
    margin-inline-end: 0.4rem;
  }
  .cv :deep(.cert small) {
    display: inline;
    margin-inline-start: 0.3rem;
  }
}
</style>
