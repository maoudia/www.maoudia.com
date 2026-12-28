<script setup lang="ts">
// What an icon of the site shows, on which ground, in which shape.
import type { Icon } from '~/brand/model'

const subject = defineModel<Icon['subject']>('subject', { required: true })
const ground = defineModel<Icon['ground']>('ground', { required: true })
const shape = defineModel<Icon['shape']>('shape', { required: true })
const { lang } = useSite()
const text = computed(() => studioText[lang.value])
</script>

<template>
  <section class="pane r-pane card">
    <h3>{{ text.subject }}</h3>
    <BrandSegments v-model="subject" :label="text.subject" :names="text.subjects" class="w-fit" />
    <h3 class="mt-5">{{ text.ground }}</h3>
    <BrandSegments v-model="ground" :label="text.ground" :names="text.grounds" class="w-fit" />
    <h3 class="mt-5">{{ text.shape }}</h3>
    <BrandSegments v-model="shape" :label="text.shape" :names="text.shapes" class="w-fit" />
    <p class="mt-3 text-sm text-muted">{{ text.shapeNote }}</p>
  </section>
</template>
