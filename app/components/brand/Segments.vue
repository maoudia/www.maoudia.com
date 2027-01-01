<script setup lang="ts" generic="Id extends string">
/** A choice between a few things, side by side. */
const props = defineProps<{
  label: string
  names: Partial<Record<Id, string>>
  icons?: Record<Id, string>
  pictures?: Record<Id, string>
}>()
const chosen = defineModel<Id>({ required: true })
const ids = computed(() => Object.keys(props.names) as Id[])
</script>

<template>
  <div class="seg" role="group" :aria-label="label">
    <button
      v-for="id in ids"
      :key="id"
      type="button"
      class="part"
      :class="[chosen === id && 'key', pictures && 'owner', icons && 'iconed']"
      :aria-pressed="chosen === id"
      @click="chosen = id"
    >
      <img v-if="pictures" :src="pictures[id]" alt="" width="24" height="24" /><UIcon
        v-if="icons"
        :name="icons[id]"
      />{{ names[id] }}
    </button>
  </div>
</template>

<style scoped>
.part {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.95rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.part:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
.part {
  white-space: nowrap;
}
@media (max-width: 400px) {
  .part {
    gap: 0.3rem;
    padding-inline: 0.55rem;
    font-size: 0.8125rem;
  }
  /* Four names side by side do not fit: each one goes under its icon. */
  .iconed {
    flex-direction: column;
    gap: 0.1rem;
    font-size: 0.75rem;
  }
}
.owner {
  padding-left: 0.4rem;
}
.owner img {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.4rem;
}
</style>
