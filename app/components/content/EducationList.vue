<script setup lang="ts">
const { lang } = useSite()
</script>

<template>
  <ul class="not-prose mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
    <li v-for="one in pageText[lang].education" :key="one.name" class="flex gap-4">
      <img
        :src="`/images/companies/${one.logo}.webp`"
        alt=""
        :data-hint="companyName(one.logo)"
        width="52"
        height="52"
        loading="lazy"
        class="mark size-13"
      />
      <div>
        <p class="font-semibold text-highlighted">{{ one.name }}</p>
        <p class="text-toned">{{ one.where }}</p>
        <p class="text-sm text-muted">{{ one.when }}</p>
      </div>
    </li>
  </ul>
</template>
