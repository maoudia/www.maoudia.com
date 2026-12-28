<script setup lang="ts">
// Every agent of the drawings is a Symbiose. `mood` is a number, so that a row of them is not a row of copies.
const props = defineProps<{ mood?: number }>()
</script>

<template><img :src="agentFace(props.mood)" alt="" width="132" height="148" class="agent-face" /></template>

<style scoped>
.agent-face {
  display: inline-block;
  flex: none;
  width: 1.75rem;
  height: auto; /* Always a circle: a flex row would stretch it. */
  align-self: center;
  object-fit: contain;
  margin-block: -0.25rem;
}
</style>
