<script setup lang="ts">
// Everything at once: nobody takes forty icons one by one.
import { platforms, type Platform } from '~/brand/app-icons'
import { KIND_ICONS } from '~/brand/choices'

defineProps<{ kind: StudioKind; owner: string; off: boolean; busy: string }>()
defineEmits<{ app: [platforms: readonly Platform[]]; sizes: []; brand: []; both: [] }>()
const { lang } = useSite()
const text = computed(() => studioText[lang.value])
const PLATFORM_ICONS: Record<Platform, string> = {
  apple: 'i-simple-icons-apple',
  android: 'i-simple-icons-android',
  web: 'i-lucide-globe',
  windows: 'i-lucide-monitor',
}
</script>

<template>
  <section class="pane r-pane card packs">
    <div>
      <h3 class="mb-1!">{{ text.packs.title }}</h3>
      <p class="text-sm text-toned">{{ kind === 'icon' ? text.packs.icon : text.packs.other }}</p>
    </div>
    <div class="flex flex-wrap gap-2">
      <template v-if="kind === 'icon'"
        ><UButton
          icon="i-lucide-folder-archive"
          :label="text.packs.all"
          color="primary"
          :disabled="off"
          @click="$emit('app', platforms)" /><UButton
          v-for="platform in platforms"
          :key="platform"
          :icon="PLATFORM_ICONS[platform]"
          :label="text.groups[platform]"
          color="neutral"
          variant="outline"
          :disabled="off"
          @click="$emit('app', [platform])"
      /></template>
      <UButton
        :icon="KIND_ICONS[kind]"
        :label="text.packs.kinds[kind]"
        color="neutral"
        variant="outline"
        :disabled="off"
        @click="$emit('sizes')"
      /><UButton
        icon="i-lucide-package"
        :label="`${text.zipBrand} ${owner}`"
        color="neutral"
        variant="outline"
        :disabled="off"
        @click="$emit('brand')"
      /><UButton
        icon="i-lucide-boxes"
        :label="text.zipAll"
        color="neutral"
        variant="outline"
        :disabled="off"
        @click="$emit('both')"
      />
    </div>
    <p v-if="busy" class="text-sm font-semibold text-highlighted" role="status">{{ busy }}</p>
  </section>
</template>

<style scoped>
.packs {
  display: grid;
  gap: 1rem;
}
</style>
