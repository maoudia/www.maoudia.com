<script setup lang="ts">
// Above the picture: go back, and add a photo, a text, a sign of the brand or a shape.
import type { Owner } from '~/brand/bundle'
import { figures, type Figure } from '~/brand/layers'

const props = defineProps<{ owner: Owner; past: number; future: number }>()
const emit = defineEmits<{
  undo: []
  redo: []
  restart: []
  text: []
  photo: [file: File]
  sign: [src: string, ratio: number]
  shape: [figure: Figure]
}>()
const { lang } = useSite()
const text = computed(() => editorText[lang.value])
const signs = computed(() => (props.owner === 'maidaf' ? brand.maidaf : [...brand.marks, ...brand.assistant]))
const input = useTemplateRef('input')
const open = reactive({ sign: false, shape: false })
function send(event: Event) {
  const field = event.target as HTMLInputElement
  const [file] = field.files ?? []
  if (file) emit('photo', file)
  field.value = '' // The same photo can be taken twice.
}
function pickSign({ full, file, w, h }: Mark) {
  open.sign = false
  emit('sign', full ?? file, w / h)
}
function pickShape(figure: Figure) {
  open.shape = false
  emit('shape', figure)
}
const add = { color: 'neutral', variant: 'outline' } as const
</script>

<template>
  <div class="bar" role="group" :aria-label="text.title">
    <div class="flex gap-1">
      <UButton
        icon="i-lucide-undo-2"
        color="neutral"
        variant="ghost"
        :aria-label="text.undo"
        :data-hint="text.undo"
        :disabled="!past"
        @click="$emit('undo')"
      />
      <UButton
        icon="i-lucide-redo-2"
        color="neutral"
        variant="ghost"
        :aria-label="text.redo"
        :data-hint="text.redo"
        :disabled="!future"
        @click="$emit('redo')"
      />
    </div>
    <div class="flex flex-wrap gap-2">
      <UButton icon="i-lucide-image-plus" :label="text.photo" v-bind="add" @click="input?.click()" />
      <input
        ref="input"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        class="hidden"
        :aria-label="text.photo"
        @change="send"
      />
      <UButton icon="i-lucide-type" :label="text.text" v-bind="add" @click="$emit('text')" />
      <UPopover v-model:open="open.sign">
        <UButton icon="i-lucide-stamp" :label="text.sign" v-bind="add" />
        <template #content>
          <div class="signs">
            <button
              v-for="mark in signs"
              :key="mark.file"
              type="button"
              :aria-label="mark.name[lang]"
              :data-hint="mark.name[lang]"
              @click="pickSign(mark)"
            >
              <img :src="mark.file" alt="" loading="lazy" />
            </button>
          </div>
        </template>
      </UPopover>
      <UPopover v-model:open="open.shape">
        <UButton icon="i-lucide-shapes" :label="text.shape" v-bind="add" />
        <template #content>
          <div class="signs">
            <button
              v-for="figure in figures"
              :key="figure"
              type="button"
              :aria-label="text.shapes[figure]"
              :data-hint="text.shapes[figure]"
              @click="pickShape(figure)"
            >
              <i :class="figure" />
            </button>
          </div>
        </template>
      </UPopover>
    </div>
    <UButton
      icon="i-lucide-rotate-ccw"
      :label="text.restart"
      color="neutral"
      variant="ghost"
      class="sm:ml-auto"
      @click="$emit('restart')"
    />
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.9rem;
}
.signs {
  display: grid;
  grid-template-columns: repeat(4, 3.5rem);
  gap: 0.5rem;
  padding: 0.75rem;
}
.signs button {
  display: grid;
  place-items: center;
  height: 3.5rem;
  padding: 0.4rem;
  border-radius: 0.75rem;
  /* A middle tone: the white signs are seen on it, and the dark ones too. */
  background: #94a3b8;
  cursor: pointer;
}
.signs button:hover,
.signs button:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
.signs img {
  max-width: 100%;
  max-height: 100%;
}
.signs i {
  width: 1.7rem;
  height: 1.7rem;
  background: #fff;
}
.signs .disc,
.signs .ring,
.signs .capsule {
  border-radius: 99px;
}
.signs .ring {
  background: none;
  border: 0.3rem solid #fff;
}
.signs .tile {
  border-radius: 22%;
}
.signs .capsule {
  width: 2.5rem;
  height: 1rem;
}
</style>
