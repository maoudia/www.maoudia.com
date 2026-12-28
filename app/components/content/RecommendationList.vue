<script setup lang="ts">
// Each quote in the words and the language of its author.
import { recommendations, recommendationsSource } from '#shared/content/recommendations'

const { lang } = useSite()
const when = (date: string) =>
  new Intl.DateTimeFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
</script>

<template>
  <div class="not-prose mt-6">
    <ul class="gap-5 lg:columns-2">
      <li
        v-for="one in recommendations"
        :key="one.name"
        class="pane r-pane mb-5 break-inside-avoid p-6"
        :class="one.code && '[column-span:all]'"
      >
        <figure>
          <blockquote :lang="one.lang">
            <pre
              v-if="one.code"
              tabindex="0"
              class="well overflow-x-auto rounded-(--r-in) p-4 text-xs/5 whitespace-pre-wrap"
              >{{ one.text }}</pre>
            <p v-else class="whitespace-pre-line text-highlighted">{{ one.text }}</p>
          </blockquote>
          <figcaption class="mt-4">
            <p class="font-semibold text-highlighted">{{ one.name }}</p>
            <p class="text-sm text-toned">{{ one.role }}</p>
            <p class="text-sm text-muted">{{ one.link[lang] }}, {{ when(one.date) }}</p>
          </figcaption>
        </figure>
      </li>
    </ul>
    <UButton
      :to="recommendationsSource"
      target="_blank"
      :label="lang === 'fr' ? 'Les lire sur LinkedIn' : 'Read them on LinkedIn'"
      color="neutral"
      variant="outline"
      size="lg"
      icon="i-simple-icons-linkedin"
      trailing-icon="i-lucide-arrow-up-right"
      class="mt-8"
    />
  </div>
</template>
