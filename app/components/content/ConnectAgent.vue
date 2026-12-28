<script setup lang="ts">
// The same server for every client. The address comes first, because it is all most of them need.
const { t } = useSite()
const picked = ref(0)
const copied = ref(false)
// On a preview or on a machine, the address is the one of that copy of the site.
const here = ref(site.url)
onMounted(() => {
  here.value = location.origin
})
const one = computed(() => {
  const client = mcpClients[picked.value]!
  return { ...client, code: client.code.replaceAll(site.url, here.value) }
})
async function copy() {
  await navigator.clipboard.writeText(one.value.code)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 1600)
}
</script>

<template>
  <div class="not-prose pane r-pane mt-8 p-4 sm:p-6">
    <div class="flex flex-wrap gap-2" role="group" :aria-label="t.clients.pick">
      <UButton
        v-for="(client, i) in mcpClients"
        :key="client.name"
        :label="client.name || t.clients.any"
        :icon="client.icon"
        color="neutral"
        :variant="i === picked ? 'solid' : 'ghost'"
        size="sm"
        :aria-pressed="i === picked"
        @click="picked = i"
      />
    </div>
    <p class="mt-4 text-sm text-toned">{{ picked ? t.clients.command : t.clients.address }}</p>
    <div class="well mt-2 flex items-start justify-between gap-3 rounded-(--r-in) p-3 pl-5">
      <pre
        class="min-w-0 flex-1 self-center overflow-x-auto font-mono text-sm sm:text-base"
        tabindex="0"
      ><CodeText :code="one.code" /></pre>
      <UButton
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        :aria-label="copied ? t.copied : t.clients.copy"
        color="neutral"
        variant="ghost"
        @click="copy"
      />
    </div>
  </div>
</template>
