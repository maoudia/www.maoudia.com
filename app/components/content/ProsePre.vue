<script setup lang="ts">
// Code blocks as Nuxt UI draws them, except ```mermaid blocks, which become diagrams.
import UPre from '@nuxt/ui/components/prose/Pre.vue'

defineOptions({ inheritAttrs: false })
defineProps<{ code?: string, language?: string }>()
</script>

<template>
  <LazyMermaidDiagram v-if="language === 'mermaid' && code" hydrate-on-visible :code="code" />
  <UPre v-else :code="code" :language="language" v-bind="$attrs"><slot /></UPre>
</template>
