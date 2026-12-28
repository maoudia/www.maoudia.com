<script setup lang="ts">
// The agent of the visitor can ask the same things: how to connect it.
const { lang, to } = useSite()
const guide = computed(() => guideText[lang.value])
</script>

<template>
  <div>
    <GuideBubble>{{ guide.agent }}</GuideBubble>
    <ConnectAgent class="connect" />
    <UButton
      :to="to('connect/')"
      :label="guide.agentMore"
      trailing-icon="i-lucide-arrow-right"
      color="neutral"
      variant="link"
      class="mt-3 px-0"
    />
  </div>
</template>

<style scoped>
.connect {
  margin-top: 0.75rem;
  padding: 0.75rem;
  box-shadow: none;
}
</style>
