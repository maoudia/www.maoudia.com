<script setup lang="ts">
// The layers of the picture, and the settings of the one that is chosen.
import type { Owner } from '~/brand/bundle'
import { isExtra, type Layer, type Sides } from '~/brand/layers'

const props = defineProps<{
  editor: BrandEditor
  owner: Owner
  icon: boolean
  colors: readonly string[]
  full: Sides
}>()
const { lang } = useSite()
const text = computed(() => editorText[lang.value])
const ICONS: Record<Layer['kind'], string> = {
  art: 'i-lucide-box',
  words: 'i-lucide-quote',
  photo: 'i-lucide-image',
  text: 'i-lucide-type',
  sign: 'i-lucide-stamp',
  shape: 'i-lucide-shapes',
}
const { chosen, layer, layers, frames } = props.editor
function nameOf(one: Layer) {
  if (one.kind === 'text' && one.text.trim()) return one.text.replaceAll('\n', ' ')
  if (one.kind === 'shape') return text.value.shapes[one.figure]
  return one.kind === 'art' && props.icon ? text.value.subject : text.value.names[one.kind]
}
/** From the front to the back, as they are seen. A wallpaper without words has no layer for them. */
const list = computed(() =>
  layers.value.filter((one) => isExtra(one) || one.hidden || frames.value.some(({ id }) => id === one.id)).toReversed(),
)
</script>

<template>
  <section class="pane r-pane card">
    <div class="split">
      <div class="min-w-0">
        <h3>{{ text.layers }}</h3>
        <ol class="list">
          <li v-for="one in list" :key="one.id" :class="[chosen === one.id && 'on', one.hidden && 'off']">
            <button type="button" class="name" :aria-pressed="chosen === one.id" @click="chosen = one.id">
              <UIcon :name="ICONS[one.kind]" /><span>{{ nameOf(one) }}</span>
            </button>
            <UButton
              :icon="one.hidden ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="`${one.hidden ? text.show : text.hide}: ${nameOf(one)}`"
              :data-hint="one.hidden ? text.show : text.hide"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="one.hidden = !one.hidden"
            />
          </li>
        </ol>
        <p class="mt-4 flex gap-2 text-sm text-muted">
          <UIcon name="i-lucide-lock" class="mt-0.5 shrink-0" />{{ text.private }}
        </p>
      </div>
      <BrandInspector v-if="layer" :key="layer.id" :editor="editor" :layer="layer" :colors="colors" :full="full" />
      <div v-else class="grid content-center gap-3 text-toned">
        <p>{{ text.hint }}</p>
        <p class="hidden text-sm text-muted lg:block">{{ text.keys }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.split {
  display: grid;
  gap: 1.5rem 2.5rem;
}
@media (min-width: 768px) {
  .split {
    grid-template-columns: minmax(0, 17rem) minmax(0, 1fr);
  }
}
.list {
  display: grid;
  gap: 0.25rem;
}
.list li {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding-right: 0.35rem;
  border-radius: 0.85rem;
}
.list li.on {
  background: color-mix(in oklab, var(--ui-primary) 14%, transparent);
  box-shadow: inset 0 0 0 1.5px var(--ui-primary);
}
.list li.off .name {
  opacity: 0.65;
}
.name {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  padding: 0.55rem 0.75rem;
  border-radius: 0.85rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
  cursor: pointer;
}
.name span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.name:focus-visible {
  outline: 3px solid var(--ui-primary);
}
</style>
