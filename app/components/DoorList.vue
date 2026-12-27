<script setup lang="ts">
// Three questions, and the pages that answer them: the menu on a computer, the sheet on a phone.
const { t, to } = useSite()
const emit = defineEmits<{ go: [] }>()
const at = (path: string) => (path.startsWith('/') ? path : path.startsWith('#') ? `${to()}${path}` : to(path))
</script>

<template>
  <div class="groups">
    <section v-for="group in t.explore.groups" :key="group.name" class="group">
      <h2 class="head">
        <span class="key"><UIcon :name="group.icon" /></span>{{ group.name }}
      </h2>
      <ul>
        <li v-for="door in group.list" :key="door.to">
          <NuxtLink :to="at(door.to)" class="door" @click="emit('go')"
            ><i><UIcon :name="door.icon" /></i><span>{{ door.name }}</span></NuxtLink
          >
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.groups {
  display: grid;
  gap: 1.5rem;
}
.head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-bottom: 0.6rem;
  font-size: 1rem;
  font-weight: 680;
  color: var(--ui-text-highlighted);
}
.head span {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--tile-r);
  font-size: 1.15rem;
}
ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem;
}
.door {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  height: 100%;
  min-height: 2.9rem;
  padding: 0.35rem 0.6rem 0.35rem 0.4rem;
  border-radius: var(--r-in);
  font-size: 0.875rem;
  font-weight: 550;
  line-height: 1.25;
  color: var(--ui-text);
  transition:
    background 0.2s,
    box-shadow 0.2s;
}
.door i {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: var(--tile-r);
  font-size: 1.1rem;
  color: var(--person);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
  transition: scale 0.35s cubic-bezier(0.2, 1.6, 0.4, 1);
}
.group:nth-child(3) .door i {
  color: var(--agent);
}
.door span {
  min-width: 0;
  overflow-wrap: break-word;
}
.door:hover,
.door[aria-current]:not([href*='#']) {
  color: var(--ui-text-highlighted);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
}
.door:hover i {
  scale: 1.12;
}
.door:focus-visible {
  outline: 2px solid var(--ui-primary);
}
@media (min-width: 1024px) {
  .groups {
    grid-template-columns: 1fr 1fr 1.7fr;
    gap: 1.25rem;
  }
  .group:not(:nth-child(3)) ul {
    grid-template-columns: 1fr;
  }
  .group:nth-child(3) {
    padding-left: 1.25rem;
    border-left: 1px solid var(--ui-border);
  }
}
</style>
