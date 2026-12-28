<script setup lang="ts">
const props = defineProps<{ /** Said by the visitor, on the right. */ mine?: boolean }>()
</script>

<template>
  <p :class="props.mine ? 'mine' : 'its'"><slot /></p>
</template>

<style scoped>
.mine,
.its {
  width: fit-content;
  max-width: 88%;
  padding: 0.6rem 0.95rem;
  border-radius: 1.15rem;
  line-height: 1.45;
  color: var(--ui-text-highlighted);
}
.mine {
  margin-left: auto;
  border-bottom-right-radius: 0.4rem;
  background: var(--person-soft);
}
.its {
  border-bottom-left-radius: 0.4rem;
  background: var(--agent-soft);
}
</style>
