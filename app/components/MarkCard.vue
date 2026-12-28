<script setup lang="ts">
// One sign of the brand: choose what is behind it, a width and a file, see it at once, take it.
import { markFile } from '~/brand/mark-file'

const props = defineProps<{ one: Mark; colors: { hex: string; name: Record<Lang, string> }[]; ground: string }>()
const { lang } = useSite()
const text = computed(() => brandText[lang.value])
const id = useId()
const ground = ref(props.ground)
const own = ref('#7c3aed')
const width = ref<number | 'own'>(1024)
const mine = ref(800)
const type = ref<'svg' | 'png' | 'webp' | 'jpg'>(props.one.type === 'SVG' ? 'svg' : 'png')
const failed = ref(false)
const busy = ref(false)
const grounds = computed(() => [
  { value: 'none', name: text.value.none },
  { value: 'duo', name: text.value.duo },
  { value: '#ffffff', name: lang.value === 'fr' ? 'Blanc' : 'White' },
  ...props.colors.map((color) => ({ value: color.hex, name: color.name[lang.value] })),
])
/** A JPG has no transparency. */
const types = computed(() =>
  (['svg', 'png', 'webp', 'jpg'] as const).filter(
    (name) => (name !== 'svg' || props.one.type === 'SVG') && (name !== 'jpg' || ground.value !== 'none'),
  ),
)
watch(types, (list) => {
  if (!list.includes(type.value)) type.value = 'png'
})
const wide = computed(() => markWidth(width.value === 'own' ? mine.value : width.value))
const plan = computed(() => markPlan(props.one, wide.value, ground.value !== 'none'))
const soft = computed(() => markSoft(props.one, wide.value, ground.value !== 'none'))
/** The preview is the file: the same plan, in percent. */
const at = computed(() => {
  const { w, h, x, y, dw, dh } = plan.value
  return {
    left: `${(x / w) * 100}%`,
    top: `${(y / h) * 100}%`,
    width: `${(dw / w) * 100}%`,
    height: `${(dh / h) * 100}%`,
  }
})
const cssOf = (value: string, duo: string) => (value === 'duo' ? duo : value)
const paint = computed(() =>
  ground.value === 'none' ? undefined : cssOf(ground.value, 'linear-gradient(to bottom right, #ffd9bd, #c9deff)'),
)
const swatch = (value: string) =>
  value === 'none' ? undefined : cssOf(value, 'linear-gradient(135deg, #ffb27a, #86b4ff)')
const fileName = computed(() =>
  props.one.file
    .split('/')
    .pop()!
    .replace(/\.\w+$/, ''),
)

async function take() {
  busy.value = true
  failed.value = false
  try {
    const order = { mark: props.one, ground: ground.value, width: plan.value.w, type: type.value }
    const { blob, type: made } = await markFile(order)
    saveFile(blob, `${fileName.value}-${wide.value}.${made}`)
  } catch {
    failed.value = true
  }
  busy.value = false
}
</script>

<template>
  <li class="pane r-pane flex flex-col overflow-hidden">
    <div class="stage">
      <div
        class="sheet"
        :class="ground === 'none' && 'clear'"
        :style="{ background: paint, aspectRatio: `${plan.w} / ${plan.h}`, '--ratio': plan.w / plan.h }"
      >
        <img :src="props.one.see ?? props.one.file" :alt="props.one.name[lang]" loading="lazy" :style="at" />
      </div>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="display text-xl">{{ props.one.name[lang] }}</h3>
      <p class="mt-1.5 mb-4 text-sm text-toned">{{ props.one.use[lang] }}</p>
      <div class="mt-auto flex flex-wrap gap-1.5" role="group" :aria-label="text.ground">
        <button
          v-for="choice in grounds"
          :key="choice.value"
          type="button"
          class="dot"
          :class="choice.value === 'none' && 'clear'"
          :style="{ background: swatch(choice.value) }"
          :aria-label="choice.name"
          :aria-pressed="ground === choice.value"
          @click="ground = choice.value"
        />
        <label class="dot wheel" :class="ground === own && 'on'"
          ><input v-model="own" type="color" :aria-label="text.own" @input="ground = own" @click="ground = own"
        /></label>
      </div>
      <div class="mt-4 flex flex-wrap gap-2 text-sm">
        <label :for="`${id}w`" class="field"
          ><span>{{ text.size }}</span
          ><select :id="`${id}w`" v-model="width">
            <option v-for="pixels in MARK_WIDTHS" :key="pixels" :value="pixels">{{ pixels }} px</option>
            <option value="own">{{ studioText[lang].custom }}</option>
          </select></label
        >
        <label v-if="width === 'own'" class="field"
          ><input v-model.number="mine" type="number" min="16" max="4096" :aria-label="studioText[lang].width" /><span
            >px</span
          ></label
        >
        <label :for="`${id}t`" class="field"
          ><span>{{ text.format }}</span
          ><select :id="`${id}t`" v-model="type">
            <option v-for="name in types" :key="name" :value="name">{{ name.toUpperCase() }}</option>
          </select></label
        >
      </div>
      <p v-if="soft" class="mt-3 text-sm text-muted">{{ text.soft }}</p>
      <UButton
        :label="`${text.download}, ${plan.w} × ${plan.h}`"
        icon="i-lucide-download"
        color="neutral"
        variant="outline"
        size="md"
        class="mt-4 w-fit"
        :loading="busy"
        @click="take"
      />
      <p v-if="failed" role="alert" class="mt-2 text-sm text-error">{{ text.failed }}</p>
    </div>
  </li>
</template>

<style scoped>
.stage {
  container-type: size;
  display: grid;
  place-items: center;
  height: 13rem;
  background: var(--ui-bg-muted);
}
/* As large as the stage allows, whatever its ratio. */
.sheet {
  position: relative;
  width: min(100cqw - 2.5rem, (100cqh - 2rem) * var(--ratio));
  border-radius: 0.6rem;
  box-shadow: 0 0 0 1px var(--ui-border);
  overflow: hidden;
  transition: background 0.25s;
}
.sheet img {
  position: absolute;
  max-width: none;
}
.clear {
  background: repeating-conic-gradient(#d5dbe6 0 25%, #fff 0 50%) 0 0 / 0.9rem 0.9rem;
}
.dot {
  position: relative;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #0f172a40;
  cursor: pointer;
}
.dot[aria-pressed='true'],
.dot.on {
  outline: 2.5px solid var(--ui-text-highlighted);
  outline-offset: 2px;
}
.dot:focus-visible,
.dot:focus-within {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
.wheel {
  overflow: hidden;
  background: conic-gradient(#ff5d3b, #ffd23f, #30a46c, #2b7fff, #7c3aed, #ff5d3b);
}
.wheel input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.field {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.8rem;
  min-height: 2.4rem;
  border-radius: 99px;
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
}
.field span {
  color: var(--ui-text-toned);
}
.field select,
.field input {
  background: none;
  font-weight: 600;
  color: var(--ui-text-highlighted);
  outline: none;
}
.field select option {
  color: #020618;
}
.field input {
  width: 4rem;
}
.field:focus-within {
  box-shadow: inset 0 0 0 2px var(--ui-primary);
}
</style>
