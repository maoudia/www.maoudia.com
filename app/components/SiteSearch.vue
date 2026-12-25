<script setup lang="ts">
const { t, lang } = useSite()
const open = ref(false)
const { data, status, execute } = useAsyncData('search', siteIndex, { server: false, immediate: false })
watch(open, (value) => { if (value && !data.value) execute() })
defineShortcuts({ meta_k: () => { open.value = !open.value } })

const groups = computed(() => {
  const pages = (data.value?.pages ?? []).toSorted((a, b) => Number(b.lang === lang.value) - Number(a.lang === lang.value))
  const group = (id: string, label: string, icon: string, article: boolean) => ({
    id, label,
    items: pages.filter((page) => !!page.date === article).map((page) => ({
      label: page.title, suffix: page.description, text: page.text, icon, to: new URL(page.url).pathname, onSelect: () => { open.value = false },
    })),
  })
  return [group('articles', t.value.blogTitle, 'i-lucide-file-text', true), group('pages', 'Pages', 'i-lucide-panels-top-left', false)]
})
</script>

<template>
  <UModal v-model:open="open" :title="t.search" :description="t.searchHint" :ui="{ content: 'sm:max-w-2xl' }">
    <UButton icon="i-lucide-search" color="neutral" variant="ghost" size="sm" :aria-label="t.search" class="max-[379px]:hidden" />
    <template #content>
      <UCommandPalette :groups="groups" :loading="status === 'pending'" :placeholder="t.searchHint" close class="h-96"
        :fuse="{ fuseOptions: { ignoreLocation: true, threshold: 0.2, keys: [{ name: 'label', weight: 5 }, { name: 'suffix', weight: 2 }, 'text'] } }" @update:open="open = $event">
        <template #empty>{{ t.noResult }}</template>
      </UCommandPalette>
    </template>
  </UModal>
</template>
