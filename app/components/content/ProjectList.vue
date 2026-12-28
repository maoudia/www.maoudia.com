<script setup lang="ts">
// Own projects first, then contributions, each with the logo of its product.
const { lang } = useSite()
/** The few links inside a text: [label](address). */
const parts = (text: string) =>
  text.split(/(\[[^\]]+\]\([^)]+\))/).map((part) => {
    const link = part.match(/^\[(.+)\]\((.+)\)$/)
    return link ? { text: link[1]!, to: link[2]! } : { text: part, to: '' }
  })
</script>

<template>
  <div class="not-prose mt-6">
    <template v-for="kind in ['own', 'helped'] as const" :key="kind">
      <h3 class="mt-7 mb-3 font-semibold text-highlighted first:mt-0">{{ projectsText[lang][kind] }}</h3>
      <ul class="grid gap-3 sm:grid-cols-2">
        <li v-for="one in projects.filter((item) => item.kind === kind)" :key="one.to" class="project" :class="kind">
          <AppIcon :blip="{ name: { en: one.logo, fr: one.logo } }" />
          <div class="min-w-0">
            <NuxtLink :to="one.to" target="_blank" class="name"
              >{{ one.name[lang] }}<UIcon name="i-lucide-arrow-up-right" class="size-4 shrink-0"
            /></NuxtLink>
            <p class="mt-1 text-sm text-toned">
              <template v-for="(part, i) in parts(one.text[lang])" :key="i"
                ><NuxtLink v-if="part.to" :to="part.to" class="more">{{ part.text }}</NuxtLink
                ><template v-else>{{ part.text }}</template></template
              >
            </p>
            <ul class="mt-2.5 flex flex-wrap gap-1.5">
              <li v-for="item in one.stack" :key="item">
                <UBadge color="neutral" variant="soft" size="sm" class="tag gap-1.5"
                  ><img
                    v-if="logoOf(item)"
                    :src="logoOf(item)"
                    alt=""
                    width="16"
                    height="16"
                    loading="lazy"
                    class="-ml-0.5 size-4 rounded-[4px]"
                  />{{ item }}</UBadge
                >
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.project {
  --size: 3.25rem;
  --x: 0;
  --y: 0;
  position: relative;
  display: flex;
  gap: 1rem;
  padding: 1rem 1.1rem;
  border-radius: var(--r-in);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border);
  transition: box-shadow 0.2s;
}
.project:hover {
  box-shadow: inset 0 0 0 2px var(--person);
}
.own:first-child {
  grid-column: 1 / -1;
}
.name {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-weight: 640;
  color: var(--ui-text-highlighted);
}
.name::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.name:focus-visible {
  outline: none;
}
.name:focus-visible::after {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
.more {
  position: relative;
  z-index: 1;
  color: var(--ui-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
