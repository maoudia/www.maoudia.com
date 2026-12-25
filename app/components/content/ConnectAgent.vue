<script setup lang="ts">
// The same server for every client. The address comes first, because it is all most of them need.
const { t } = useSite()
const picked = ref(0), copied = ref(false)
const one = computed(() => mcpClients[picked.value]!)
async function copy() { await navigator.clipboard.writeText(one.value.code); copied.value = true; setTimeout(() => { copied.value = false }, 1600) }
</script>

<template>
  <div class="not-prose pane r-pane mt-8 p-4 sm:p-6">
    <div class="flex flex-wrap gap-2" role="group" :aria-label="t.clients.pick">
      <UButton v-for="(client, i) in mcpClients" :key="client.name" :label="client.name || t.clients.any" :icon="client.icon" color="neutral" :variant="i === picked ? 'solid' : 'ghost'" size="sm" :aria-pressed="i === picked" @click="picked = i" />
    </div>
    <p class="mt-4 text-sm text-toned">{{ picked ? one.where ? `${t.clients.file} ${one.where}` : t.clients.command : t.clients.address }}</p>
    <div class="well mt-2 flex items-start justify-between gap-3 rounded-(--r-in) p-3 pl-5">
      <pre class="min-w-0 flex-1 self-center overflow-x-auto font-mono text-sm sm:text-base" tabindex="0">{{ one.code }}</pre>
      <UButton :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'" :aria-label="copied ? t.copied : t.clients.copy" color="neutral" variant="ghost" @click="copy" />
    </div>
  </div>
</template>
