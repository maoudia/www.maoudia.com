<script setup lang="ts">
// The settings of one layer: dials for its place, its words, its colour, its order.
import {
  cleanSize,
  cleanTurn,
  cropTo,
  cutAt,
  squareTrim,
  isCover,
  isExtra,
  limitsOf,
  type Effect,
  type Layer,
  type Side,
  type Sides,
} from '~/brand/layers'

const props = defineProps<{ editor: BrandEditor; layer: Layer; colors: readonly string[]; full: Sides }>()
const { lang } = useSite()
const text = computed(() => editorText[lang.value])
const id = useId()
const extra = computed(() => isExtra(props.layer))
const fills = computed(() => isCover(props.layer))
const percent = (value: number) => `${Math.round(value * 100)} %`
/** A dial turns evenly when each step multiplies the size. */
const dials = computed(() => {
  const { layer, editor } = props
  const [least, most] = limitsOf(layer)
  const { size, turn, opacity } = layer
  return [
    {
      key: 'size',
      label: text.value.size,
      icon: 'i-lucide-scaling',
      min: Math.log2(least),
      max: Math.log2(most),
      step: 0.05,
      value: percent(size),
      model: Math.log2(size),
      set: (value: number) => editor.change({ size: cleanSize(layer, 2 ** value) }),
    },
    !fills.value && {
      key: 'turn',
      label: text.value.turn,
      icon: 'i-lucide-rotate-cw',
      min: -180,
      max: 180,
      step: 1,
      value: `${Math.round(turn)}°`,
      model: turn,
      endless: true,
      set: (value: number) => editor.change({ turn: cleanTurn(value) }),
    },
    {
      key: 'opacity',
      label: text.value.opacity,
      icon: 'i-lucide-blend',
      min: 0.1,
      max: 1,
      step: 0.05,
      value: percent(opacity),
      model: opacity,
      set: (value: number) => editor.change({ opacity: Math.round(value * 100) / 100 }),
    },
    layer.kind === 'photo' &&
      !fills.value && {
        key: 'round',
        label: text.value.corner,
        icon: 'i-lucide-square-round-corner',
        min: 0,
        max: 1,
        step: 0.05,
        value: percent(layer.round),
        model: layer.round,
        set: (value: number) => editor.change({ round: Math.round(value * 100) / 100 }),
      },
  ].filter((dial) => dial !== false)
})
/** One dial for each edge, for the keyboard too. */
const SIDES = [
  { side: 0, icon: 'i-lucide-panel-top' },
  { side: 1, icon: 'i-lucide-panel-right' },
  { side: 2, icon: 'i-lucide-panel-bottom' },
  { side: 3, icon: 'i-lucide-panel-left' },
] as const
const frame = computed(() => props.editor.frames.value.find(({ id: name }) => name === props.layer.id))
function cut(side: Side, to: number) {
  const { editor, layer, full } = props
  if (frame.value) editor.change(cropTo(layer, side, to, { frame: frame.value, full }))
}
function square() {
  const { editor, layer, full } = props
  if (frame.value) editor.change({ trim: squareTrim(layer, frame.value, full) })
}
const actions = computed(() => {
  const { editor } = props
  const { kind, flip } = props.layer
  const t = text.value
  return [
    { icon: 'i-lucide-arrow-up', label: t.up, run: () => editor.step(1) },
    { icon: 'i-lucide-arrow-down', label: t.down, run: () => editor.step(-1) },
    { icon: 'i-lucide-crosshair', label: extra.value ? t.middle : t.upright, run: editor.home },
    (kind === 'photo' || kind === 'sign') && {
      icon: 'i-lucide-flip-horizontal-2',
      label: t.flip,
      run: () => editor.change({ flip: !flip }),
    },
    extra.value && { icon: 'i-lucide-copy', label: t.copy, run: editor.copy },
    extra.value && { icon: 'i-lucide-trash-2', label: t.remove, run: editor.remove },
  ].filter((action) => action !== false)
})
const words = computed({
  get: () => (props.layer.kind === 'text' ? props.layer.text : ''),
  set: (value) => props.editor.change({ text: value }),
})
const effect = computed({
  get: () => (props.layer.kind === 'photo' ? props.layer.effect : 'none'),
  set: (value: Effect) => props.editor.change({ effect: value }),
})
</script>

<template>
  <div class="grid min-w-0 content-start gap-5">
    <div class="flex flex-wrap gap-x-5 gap-y-4">
      <LookDial
        v-for="dial in dials"
        :key="dial.key"
        :model-value="dial.model"
        :label="dial.label"
        :icon="dial.icon"
        :min="dial.min"
        :max="dial.max"
        :step="dial.step"
        :value="dial.value"
        :endless="'endless' in dial"
        @update:model-value="dial.set"
      />
    </div>
    <label v-if="layer.kind === 'text'" :for="id" class="field"
      >{{ text.text }}<UTextarea :id="id" v-model="words" :rows="1" maxlength="160" autoresize class="w-full"
    /></label>
    <div v-if="'color' in layer" role="group" :aria-label="text.color" class="chips items-center">
      <button
        v-for="color in colors"
        :key="color"
        type="button"
        class="drop"
        :style="{ background: color }"
        :aria-label="color"
        :aria-pressed="layer.color === color"
        @click="editor.change({ color })"
      />
      <label class="own"
        ><input
          type="color"
          :value="layer.color"
          @input="editor.change({ color: ($event.target as HTMLInputElement).value })"
        />{{ text.own }}</label
      >
    </div>
    <template v-if="layer.kind === 'photo'">
      <BrandSegments v-model="effect" :label="text.effect" :names="text.effects" class="w-fit" />
      <div class="chips">
        <BrandChip :on="fills" @pick="editor.cover(!fills)">{{ text.cover }}</BrandChip>
      </div>
    </template>
    <div v-if="editor.crops.value" class="grid gap-4">
      <div class="chips">
        <BrandChip :on="editor.cropping.value" @pick="editor.toggleCrop"
          ><UIcon name="i-lucide-crop" class="mr-1.5" />{{ text.crop }}</BrandChip
        ><template v-if="editor.cropping.value"
          ><BrandChip :on="false" @pick="square">{{ text.square }}</BrandChip
          ><BrandChip :on="!layer.trim" @pick="editor.change({ trim: undefined })">{{
            text.whole
          }}</BrandChip></template
        >
      </div>
      <div v-if="editor.cropping.value" class="flex flex-wrap gap-x-5 gap-y-4">
        <LookDial
          v-for="{ side, icon } in SIDES"
          :key="side"
          :model-value="cutAt(layer, side)"
          :label="text.sides[side]!"
          :icon="icon"
          :min="0"
          :max="0.95"
          :step="0.01"
          :value="percent(cutAt(layer, side))"
          @update:model-value="cut(side, $event)"
        />
      </div>
    </div>
    <div class="flex flex-wrap gap-1">
      <UButton
        v-for="{ icon, label, run } in actions"
        :key="icon"
        :icon="icon"
        :aria-label="label"
        :data-hint="label"
        color="neutral"
        variant="ghost"
        @click="run"
      />
    </div>
  </div>
</template>

<style scoped>
.drop {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #64748b80;
  cursor: pointer;
}
.drop[aria-pressed='true'],
.drop:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
.own {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: 0.4rem;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
}
.own input {
  width: 2.5rem;
  height: 2rem;
  cursor: pointer;
}
</style>
