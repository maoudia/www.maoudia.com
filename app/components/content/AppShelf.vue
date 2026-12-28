<script setup lang="ts">
// The software, as the home screen of a tablet: folders by purpose, a touch tells what an icon is for.
const { lang, t } = useSite()
const text = computed(() => usesText[lang.value])
const one = ref(apps[0]!)
const touched = ref(false)
useDismiss('.card, .shelf button', touched, () => {
  touched.value = false
})
const groups = Object.keys(usesText.en.groups) as App['group'][]
function open(item: App) {
  one.value = item
  touched.value = true
}
const blip = (item: App) => ({ name: { en: item.name, fr: item.name }, icon: item.icon })
</script>

<template>
  <div class="not-prose mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
    <div class="pane r-pane grid gap-x-10 gap-y-9 p-5 sm:p-8 md:grid-cols-2">
      <section v-for="group in groups" :key="group">
        <h3 class="font-semibold text-highlighted">{{ text.groups[group] }}</h3>
        <ul class="shelf mt-4">
          <li v-for="item in apps.filter((app) => app.group === group)" :key="item.name">
            <button type="button" :aria-pressed="one === item" @click="open(item)">
              <AppIcon :blip="blip(item)" /><span>{{ item.name }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>
    <aside class="card pane pane-thick r-pane p-6" :class="!touched && 'max-lg:hidden'" aria-live="polite">
      <UButton
        icon="i-lucide-x"
        :aria-label="t.show.close"
        color="neutral"
        variant="ghost"
        class="absolute! top-2 right-2 lg:hidden"
        @click="touched = false"
      />
      <AppIcon :key="one.name" :blip="blip(one)" class="big" />
      <div>
        <p class="text-sm text-toned lg:mt-5">{{ text.groups[one.group] }}</p>
        <h3 class="display mt-1 text-2xl">{{ one.name }}</h3>
        <p class="mt-2 text-toned">{{ one.role[lang] }}</p>
        <NuxtLink
          :to="one.to"
          target="_blank"
          class="mt-3 inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
          >{{ text.visit }}<UIcon name="i-lucide-arrow-up-right" class="size-4"
        /></NuxtLink>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.shelf {
  --x: 0;
  --y: 0;
  --size: 3.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.75rem, 1fr));
  gap: 0.9rem 0.25rem;
}
button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 5.6rem;
  padding: 0.4rem 0.1rem;
  border-radius: var(--r-in);
  font-size: 0.75rem;
  font-weight: 550;
  line-height: 1.2;
  text-align: center;
  color: var(--ui-text-toned);
  cursor: pointer;
  transition:
    translate 0.25s cubic-bezier(0.2, 1.4, 0.4, 1),
    background 0.2s;
}
button:hover {
  translate: 0 -4px;
}
button:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 1px;
}
button[aria-pressed='true'] {
  color: var(--ui-text-highlighted);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 2px var(--person);
}
.card {
  position: sticky;
  top: 6.5rem;
  align-self: start;
  --x: 0;
  --y: 0;
}
.big {
  --size: 5.5rem;
}
@media (max-width: 1023px) {
  .card {
    top: auto;
    bottom: 0.75rem;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 1.1rem;
    padding: 1rem 5.5rem 1rem 1rem;
  }
  .big {
    --size: 4rem;
  }
  .card h3 {
    font-size: 1.125rem;
  }
  .card p,
  .card a {
    font-size: 0.875rem;
    margin-top: 0.15rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .big {
    animation: pop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1);
  }
  @keyframes pop {
    from {
      scale: 0.7;
    }
  }
}
</style>
