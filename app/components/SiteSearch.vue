<script setup lang="ts">
// Algolia ranks, with its typo tolerance. The index of the build completes: a page Algolia does not know yet is found too,
// a page that is gone is never shown, and the search still works when Algolia does not answer.
const { t, lang, to } = useSite()
const open = ref(false)
const words = ref('')
const ranked = ref<{ path: string; snippet: string }[]>([])
const live = ref(false)
const { data, status, execute } = useAsyncData('search', siteIndex, { server: false, immediate: false })
watch(open, (value) => {
  if (value && !data.value) execute()
  if (!value) words.value = ''
})
defineShortcuts({
  meta_k: () => {
    open.value = !open.value
  },
  '/': () => {
    open.value = true
  },
})

let asked = 0
let timer: ReturnType<typeof setTimeout> | undefined
watch(words, (value) => {
  clearTimeout(timer)
  const turn = ++asked
  const query = value.trim()
  if (query.length < 2) {
    ranked.value = []
    live.value = false
    return
  }
  timer = setTimeout(async () => {
    const hits = await searchAlgolia(query, lang.value).catch(() => undefined)
    if (turn !== asked) return
    live.value = !!hits
    ranked.value = hits ?? []
  }, 140)
})
const pathOf = (url: string) => new URL(url).pathname
/** Every term is on the page, or it scores nothing. A term in the title counts most, then the language of the visitor. */
function scoreOf(page: SiteIndex['pages'][number], terms: string[]) {
  const title = page.title.toLowerCase()
  const text = `${page.description} ${page.text}`.toLowerCase()
  if (!terms.every((term) => title.includes(term) || text.includes(term))) return 0
  return terms.filter((term) => title.includes(term)).length * 10 + Number(page.lang === lang.value) * 5 + 1
}
/** The words around a term, without the marks of Markdown. */
function snippetOf(text: string, term: string) {
  const at = text.toLowerCase().indexOf(term)
  if (at < 0) return ''
  const around = text.slice(Math.max(0, at - 30), at + 90)
  return `…${around.replace(/[*_`#>|\n[\]]+/g, ' ').replace(/\([^)]*\)/g, ' ')}…`
}
const pages = computed(() => {
  const all = (data.value?.pages ?? []).map((page) => ({ ...page, path: pathOf(page.url) }))
  const query = words.value.trim().toLowerCase()
  if (query.length < 2) return all.filter((page) => page.lang === lang.value).map((page) => ({ page, snippet: '' }))
  const first = ranked.value.flatMap(({ path, snippet }) => {
    const page = all.find((one) => one.path === path)
    return page ? [{ page, snippet }] : []
  })
  const terms = query.split(/\s+/)
  const rest = all
    .filter((page) => !first.some((one) => one.page.path === page.path))
    .map((page) => ({ page, score: scoreOf(page, terms) }))
    .filter((one) => one.score)
    .sort((a, b) => b.score - a.score)
  return [...first, ...rest.map(({ page }) => ({ page, snippet: snippetOf(page.text, terms[0]!) }))].slice(0, 14)
})
const item = ({ page, snippet }: (typeof pages.value)[number], icon: string) => ({
  label: page.title,
  description: snippet || page.description,
  icon,
  suffix: page.lang === lang.value ? '' : page.lang.toUpperCase(),
  to: page.path,
  onSelect: () => {
    open.value = false
  },
})
const groups = computed(() => {
  const list = [
    {
      id: 'articles',
      label: t.value.blogTitle,
      ignoreFilter: true,
      items: pages.value
        .filter(({ page }) => page.date)
        .slice(0, 7)
        .map((one) => item(one, 'i-lucide-file-text')),
    },
    {
      id: 'pages',
      label: 'Pages',
      ignoreFilter: true,
      items: pages.value
        .filter(({ page }) => !page.date)
        .slice(0, 8)
        .map((one) => item(one, 'i-lucide-panels-top-left')),
    },
  ]
  const needs = {
    id: 'needs',
    label: t.value.searchNeeds,
    ignoreFilter: true,
    items: t.value.finder.list.map((one) => ({
      label: one.say,
      icon: one.icon,
      to: `${to()}#services`,
      onSelect: () => {
        open.value = false
      },
    })),
  }
  return words.value.trim().length < 2 ? [needs, list[0]!] : list.filter((one) => one.items.length)
})
</script>

<template>
  <UModal v-model:open="open" :title="t.search" :description="t.searchHint" :ui="{ content: 'sm:max-w-2xl' }">
    <UButton
      icon="i-lucide-search"
      data-hint="search"
      color="neutral"
      variant="ghost"
      size="sm"
      :aria-label="t.search"
      class="max-[379px]:hidden"
    />
    <template #content>
      <UCommandPalette
        v-model:search-term="words"
        :groups="groups"
        :loading="status === 'pending'"
        :placeholder="t.searchHint"
        close
        class="h-[min(34rem,80svh)]"
        :ui="{ itemDescription: 'line-clamp-1' }"
        @update:open="open = $event"
      >
        <template #empty>{{ t.noResult }}</template>
        <template #footer>
          <div class="flex items-center justify-between gap-4 text-xs text-muted">
            <span class="max-sm:hidden"><UKbd value="meta" /> <UKbd value="K" /></span
            ><a
              href="https://www.algolia.com"
              target="_blank"
              rel="noopener"
              class="ml-auto flex items-center gap-1.5"
              :class="!live && 'opacity-60'"
              >{{ t.searchBy }}
              <UIcon name="i-simple-icons-algolia" class="size-4 text-[#003dff] dark:text-white" /> Algolia</a
            >
          </div>
        </template>
      </UCommandPalette>
    </template>
  </UModal>
</template>
