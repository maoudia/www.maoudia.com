<script setup lang="ts">
const { lang } = useSite()
</script>

<template>
  <div class="not-prose grid gap-x-10 gap-y-8 sm:grid-cols-2">
    <section v-for="shelf in library()" :key="shelf.key">
      <h3 class="flex items-center gap-2 font-semibold text-highlighted">
        <i class="size-3 rounded-full" :style="{ background: shelf.color }" />{{ shelf[lang] }}
      </h3>
      <ul class="mt-4 space-y-3">
        <li v-for="one in shelf.books" :key="one.title" class="grid grid-cols-[3rem_1fr] items-center gap-x-4">
          <img
            :src="coverOf(one)"
            alt=""
            width="48"
            height="63"
            loading="lazy"
            class="row-span-2 h-16 w-12 rounded-md object-cover shadow-md"
          />
          <ULink :to="bookUrl(one)" target="_blank" class="self-end text-primary underline underline-offset-4">{{
            one.title
          }}</ULink>
          <span class="self-start text-sm text-muted">{{ one.author }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
