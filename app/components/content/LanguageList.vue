<script setup lang="ts">
const { lang } = useSite()
</script>

<template>
  <ul class="not-prose mt-6 grid gap-4 sm:grid-cols-2">
    <li v-for="one in pageText[lang].languages" :key="one.code" class="well flex gap-4 rounded-(--r-in) p-5">
      <LangFlag :code="one.code" class="size-13" />
      <div>
        <p class="display text-xl">{{ one.name }}</p>
        <p class="text-toned">{{ one.level }}</p>
        <ul class="mt-3 space-y-1.5 text-sm">
          <li v-for="use in one.uses" :key="use" class="flex gap-2">
            <UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-(--person)" />{{ use }}
          </li>
        </ul>
        <ULink
          :to="one.to"
          class="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-4 print:hidden"
          >{{ one.read }}</ULink
        >
      </div>
    </li>
  </ul>
</template>
