<script setup lang="ts">
const { t } = useSite()
const route = useRoute()
const done = ref(false)
const ask = (base: string) => `${base}${encodeURIComponent(`${t.value.askPrompt} ${site.url}${rawOf(route.path)}`)}`
async function copy() {
  // Safari only allows a copy that starts in the click, so the text is handed over as a promise.
  const blob = fetch(rawOf(route.path)).then(
    async (response) => new Blob([await response.text()], { type: 'text/plain' }),
  )
  await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
  done.value = true
  setTimeout(() => {
    done.value = false
  }, 2000)
}
const items = computed(() => [
  { label: t.value.view, icon: 'i-lucide-file-code', to: rawOf(route.path), external: true, target: '_blank' },
  { label: t.value.askClaude, icon: 'i-simple-icons-claude', to: ask('https://claude.ai/new?q='), target: '_blank' },
  { label: t.value.askChatgpt, icon: 'i-lucide-message-circle', to: ask('https://chatgpt.com/?q='), target: '_blank' },
])
</script>

<template>
  <UFieldGroup>
    <UButton
      :label="done ? t.copied : t.copy"
      :icon="done ? 'i-lucide-check' : 'i-lucide-copy'"
      color="neutral"
      variant="outline"
      @click="copy"
    />
    <UDropdownMenu :items="items" :content="{ align: 'end' }"
      ><UButton
        icon="i-lucide-chevron-down"
        data-hint="forAgent"
        color="neutral"
        variant="outline"
        :aria-label="t.forAgent"
    /></UDropdownMenu>
  </UFieldGroup>
</template>
