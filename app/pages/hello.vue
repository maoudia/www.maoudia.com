<script setup lang="ts">
// The first message, written by the visitor or drafted by their agent. It stays in the browser: the draft arrives behind the #.
const { t, lang } = useSite()
const route = useRoute()
const d = computed(() => t.value.hello)
const fields = ['need', 'who', 'success'] as const
const form = reactive({ need: '', who: '', success: '' })
const drafted = ref(false), done = ref(false)
const message = computed(() => [d.value.opening, ...fields.filter((key) => form[key].trim()).map((key) => `${d.value[key]}\n${form[key].trim()}`)].join('\n\n'))
function read() {
  const draft = new URLSearchParams(route.hash.slice(1))
  if (!draft.has('need')) return
  for (const key of fields) form[key] = (draft.get(key) ?? '').slice(0, 600)
  drafted.value = true
}
onMounted(read)
watch(() => route.hash, read)
watch(message, () => { done.value = false })
async function copy() { await navigator.clipboard.writeText(message.value); done.value = true }
usePageSeo({ title: t.value.hello.title, description: t.value.hello.text, other: lang.value === 'fr' ? '/hello/' : '/fr/hello/' })
</script>

<template>
  <UContainer class="pt-10 pb-24 lg:pt-16">
    <h1 class="display text-5xl sm:text-6xl">{{ d.title }}</h1>
    <p class="mt-5 max-w-2xl text-lg text-toned">{{ d.text }}</p>
    <UAlert v-if="drafted" icon="i-lucide-bot" color="primary" variant="subtle" :title="d.drafted" class="mt-8" />
    <div class="mt-10 grid gap-6 lg:grid-cols-2">
      <form class="pane r-pane space-y-6 p-5 sm:p-8" @submit.prevent>
        <div v-for="(key, i) in fields" :key="key">
          <label :for="key" class="font-semibold text-highlighted">{{ d[key] }}</label>
          <textarea :id="key" v-model="form[key]" maxlength="600" :placeholder="d.hints[i]" class="well mt-2 block min-h-24 w-full resize-y rounded-[calc(var(--round)*1.2rem)] p-4 text-default placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary" />
        </div>
      </form>
      <section class="pane r-pane flex flex-col p-5 sm:p-8" :aria-label="d.message">
        <h2 class="font-semibold text-highlighted">{{ d.message }}</h2>
        <p class="mt-4 flex-1 whitespace-pre-wrap text-lg wrap-anywhere">{{ message }}</p>
        <div class="mt-8 flex flex-wrap gap-3">
          <UButton :label="done ? d.copied : d.copy" :icon="done ? 'i-lucide-check' : 'i-lucide-copy'" size="xl" color="neutral" @click="copy" />
          <UButton :to="contact" target="_blank" :label="d.open" size="xl" color="neutral" variant="outline" trailing-icon="i-lucide-arrow-up-right" />
        </div>
      </section>
    </div>
  </UContainer>
</template>
