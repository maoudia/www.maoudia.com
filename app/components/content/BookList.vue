<script setup lang="ts">
const { lang } = useSite()
</script>

<template>
  <div class="not-prose grid gap-x-10 gap-y-8 sm:grid-cols-2">
    <section v-for="shelf in library()" :key="shelf.key">
      <h3 class="flex items-center gap-2 font-semibold text-highlighted"><i class="size-3 rounded-full" :style="{ background: shelf.color }" />{{ shelf[lang] }}</h3>
      <ul class="mt-3 space-y-2">
        <li v-for="one in shelf.books" :key="one.title">
          <ULink :to="bookUrl(one)" target="_blank" class="text-primary underline underline-offset-4">{{ one.title }}</ULink>
          <span class="block text-sm text-muted">{{ one.author }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
