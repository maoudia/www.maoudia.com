<script setup lang="ts">
// The line from the need to the live app, with the station where the work is now.
defineProps<{ station: number }>()
const { lang } = useSite()
const texts = computed(() => factoryText[lang.value])
</script>

<template>
  <ol class="steps">
    <li
      v-for="(one, i) in texts.steps"
      :key="one.name"
      :aria-current="station === i ? 'step' : undefined"
      :class="[station === i && 'on', station > i && 'past', (i === 0 || i === 5) && 'person']"
    >
      <UIcon :name="one.icon" /><span>{{ one.name }}</span>
    </li>
  </ol>
</template>

<style scoped>
.steps {
  display: flex;
  gap: 0.25rem;
  padding: 0.75rem;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid var(--ui-border);
}
.steps li {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0 0.8rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--ui-text-toned);
  transition:
    background 0.4s,
    color 0.4s;
}
.steps .past {
  color: var(--ui-text-highlighted);
}
.steps .past .iconify {
  color: var(--ui-success);
}
.steps .on {
  color: var(--key-text);
  background: var(--key-fill, var(--key));
  box-shadow: var(--key-shadow);
}
.steps .on.person {
  color: #1a0d02;
  background: var(--person);
}
.steps .person .iconify {
  color: inherit;
}
@media (max-width: 899px) {
  .steps li:not(.on) span {
    display: none;
  }
  .steps li {
    flex: 1 0 auto;
    padding: 0 0.6rem;
  }
}
</style>
