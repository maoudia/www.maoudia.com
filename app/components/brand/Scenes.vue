<script setup lang="ts" generic="Id extends string">
// The drawings to choose from. The studio paints them, in the light of the moment.
defineProps<{ title: string; list: readonly { id: Id; name: string }[] }>()
const chosen = defineModel<Id>({ required: true })
/** One for each drawing, in the order of the list. */
const canvases = useTemplateRef<HTMLCanvasElement[]>('canvases')
defineExpose({ canvases })
</script>

<template>
  <section>
    <h3>{{ title }}</h3>
    <div class="scenes">
      <button
        v-for="{ id, name } in list"
        :key="id"
        type="button"
        class="scene"
        :class="chosen === id && 'on'"
        :aria-pressed="chosen === id"
        @click="chosen = id"
      >
        <canvas ref="canvases" width="480" height="240" aria-hidden="true" /><span>{{ name }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.scenes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(13rem, 42%), 1fr));
  gap: 0.9rem;
}
.scene {
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
}
.scene canvas {
  width: 100%;
  height: auto;
  aspect-ratio: 2;
  border-radius: 1rem;
  box-shadow:
    inset 0 0 0 1px var(--ui-border),
    0 0.6rem 1.2rem -0.8rem var(--shade);
  transition: translate 0.3s cubic-bezier(0.2, 1.6, 0.4, 1);
}
.scene span {
  display: block;
  padding-top: 0.45rem;
}
.scene:hover canvas {
  translate: 0 -4px;
}
.scene.on {
  color: var(--ui-text-highlighted);
}
.scene.on canvas {
  outline: 3px solid var(--key);
  outline-offset: 3px;
}
.scene:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
</style>
