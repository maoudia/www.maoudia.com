<script setup lang="ts">
// The colours of MAIDAF, and the shape of its icon.
import { tints } from '~/brand/flat/art'
import type { FlatIcon } from '~/brand/vector'

defineProps<{ kind: StudioKind }>()
/** Nothing when a theme replaces these colours: each of them is then a new choice. */
const chosen = defineModel<FlatIcon['tint'] | undefined>('tint', { required: true })
const shape = defineModel<FlatIcon['shape']>('shape', { required: true })
const { lang } = useSite()
const text = computed(() => studioText[lang.value])
</script>

<template>
  <section class="pane r-pane card">
    <h3>{{ text.tint }}</h3>
    <div class="chips">
      <BrandChip v-for="(tint, id) in tints" :key="id" :on="chosen === id" @pick="chosen = id"
        ><i class="dot" :style="{ background: tint.ground }" />{{ text.tints[id] }}</BrandChip
      ><BrandChip v-if="kind === 'icon'" :on="chosen === 'none'" @pick="chosen = 'none'"
        ><i class="dot checks" />{{ text.grounds.none }}</BrandChip
      >
    </div>
    <template v-if="kind === 'icon'"
      ><h3 class="mt-5">{{ text.shape }}</h3>
      <BrandSegments v-model="shape" :label="text.shape" :names="text.shapes" class="w-fit" />
      <p class="mt-3 text-sm text-muted">{{ text.shapeNote }}</p></template
    >
  </section>
</template>

<style scoped>
.dot {
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #0f172a40;
}
</style>
