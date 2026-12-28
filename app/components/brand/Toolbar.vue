<script setup lang="ts">
// Under the preview: the kind of drawing, its size, and the file to take.
import { KIND_ICONS, type FileType } from '~/brand/choices'
import type { Size } from '~/brand/model'

const props = defineProps<{ size: Size; format?: Format; types: FileType[]; off: boolean; busy: string }>()
defineEmits<{ surprise: []; take: [] }>()
const kind = defineModel<StudioKind>('kind', { required: true })
const type = defineModel<FileType>('type', { required: true })
const { lang } = useSite()
const text = computed(() => studioText[lang.value])
const typeNames = computed<Partial<Record<FileType, string>>>(() =>
  Object.fromEntries(props.types.map((name) => [name, name.toUpperCase()])),
)
</script>

<template>
  <div class="bar">
    <BrandSegments v-model="kind" :label="text.preview" :names="text.kinds" :icons="KIND_ICONS" />
    <p class="text-sm text-toned">
      <b class="text-highlighted">{{ size.w }} × {{ size.h }}</b>
      <template v-if="format"
        >·
        <NuxtLink v-if="format.source" :to="format.source" target="_blank" class="underline underline-offset-2">{{
          text.official
        }}</NuxtLink><template v-else>{{ text.common }}</template></template
      >
    </p>
    <div class="flex flex-wrap gap-2 sm:ml-auto">
      <UButton
        icon="i-lucide-dices"
        :label="text.surprise"
        color="neutral"
        variant="outline"
        @click="$emit('surprise')"
      />
      <BrandSegments v-model="type" :label="text.file" :names="typeNames" />
      <UButton
        icon="i-lucide-download"
        :label="busy || text.take"
        color="neutral"
        :disabled="off"
        aria-live="polite"
        @click="$emit('take')"
      />
    </div>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem 1.25rem;
}
</style>
