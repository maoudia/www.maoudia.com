<script setup lang="ts">
// One sign of the brand: choose what is behind it, a width and a file, see it at once, take it.
const props = defineProps<{ one: Mark; colors: { hex: string; name: Record<Lang, string> }[]; ground: string }>()
const { lang } = useSite()
const d = computed(() => brandText[lang.value])
const id = useId()
const ground = ref(props.ground)
const own = ref('#7c3aed')
const width = ref<number | 'own'>(1024)
const mine = ref(800)
const type = ref<'svg' | 'png' | 'webp' | 'jpg'>(props.one.type === 'SVG' ? 'svg' : 'png')
const failed = ref(false)
const busy = ref(false)
const grounds = computed(() => [
  { value: 'none', name: d.value.none },
  { value: 'duo', name: d.value.duo },
  { value: '#ffffff', name: lang.value === 'fr' ? 'Blanc' : 'White' },
  ...props.colors.map((one) => ({ value: one.hex, name: one.name[lang.value] })),
])
/** A JPG has no transparency. */
const types = computed(() =>
  (['svg', 'png', 'webp', 'jpg'] as const).filter(
    (one) => (one !== 'svg' || props.one.type === 'SVG') && (one !== 'jpg' || ground.value !== 'none'),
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
const paint = computed(() =>
  ground.value === 'duo'
    ? 'linear-gradient(to bottom right, #ffd9bd, #c9deff)'
    : ground.value === 'none'
      ? undefined
      : ground.value,
)

async function draw() {
  const { w, h, x, y, dw, dh } = plan.value
  if (type.value === 'svg')
    return {
      blob: new Blob([markSvg(await (await fetch(props.one.file)).text(), props.one, w, ground.value)], {
        type: 'image/svg+xml',
      }),
      type: 'svg',
    }
  const image = new Image()
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const pen = canvas.getContext('2d')!
  // An SVG is drawn at its final size: scaled up later, it would be soft.
  image.src =
    props.one.type === 'SVG'
      ? `data:image/svg+xml,${encodeURIComponent(markSvg(await (await fetch(props.one.file)).text(), props.one, w, ground.value))}`
      : (props.one.full ?? props.one.file)
  await image.decode()
  if (props.one.type === 'SVG') pen.drawImage(image, 0, 0, w, h)
  else {
    if (ground.value === 'duo') {
      const k = (w * h) / (w * w + h * h)
      const fade = pen.createLinearGradient(w / 2 - h * k, h / 2 - w * k, w / 2 + h * k, h / 2 + w * k)
      fade.addColorStop(0, '#ffd9bd')
      fade.addColorStop(1, '#c9deff')
      pen.fillStyle = fade
    } else pen.fillStyle = ground.value
    if (ground.value !== 'none') pen.fillRect(0, 0, w, h)
    pen.imageSmoothingQuality = 'high'
    pen.drawImage(image, x, y, dw, dh)
  }
  return fileOf(canvas, Infinity, type.value)
}
async function take() {
  busy.value = true
  failed.value = false
  try {
    const { blob, type: made } = await draw()
    saveFile(
      blob,
      `${props.one.file
        .split('/')
        .pop()!
        .replace(/\.\w+$/, '')}-${wide.value}.${made}`,
    )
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
      <div class="mt-auto flex flex-wrap gap-1.5" role="group" :aria-label="d.ground">
        <button
          v-for="one in grounds"
          :key="one.value"
          type="button"
          class="dot"
          :class="one.value === 'none' && 'clear'"
          :style="{
            background:
              one.value === 'duo'
                ? 'linear-gradient(135deg, #ffb27a, #86b4ff)'
                : one.value === 'none'
                  ? undefined
                  : one.value,
          }"
          :aria-label="one.name"
          :aria-pressed="ground === one.value"
          @click="ground = one.value"
        />
        <label class="dot wheel" :class="ground === own && 'on'"
          ><input v-model="own" type="color" :aria-label="d.own" @input="ground = own" @click="ground = own"
        /></label>
      </div>
      <div class="mt-4 flex flex-wrap gap-2 text-sm">
        <label :for="`${id}w`" class="field"
          ><span>{{ d.size }}</span
          ><select :id="`${id}w`" v-model="width">
            <option v-for="one in MARK_WIDTHS" :key="one" :value="one">{{ one }} px</option>
            <option value="own">{{ studioText[lang].custom }}</option>
          </select></label
        >
        <label v-if="width === 'own'" class="field"
          ><input v-model.number="mine" type="number" min="16" max="4096" :aria-label="studioText[lang].width" /><span
            >px</span
          ></label
        >
        <label :for="`${id}t`" class="field"
          ><span>{{ d.format }}</span
          ><select :id="`${id}t`" v-model="type">
            <option v-for="one in types" :key="one" :value="one">{{ one.toUpperCase() }}</option>
          </select></label
        >
      </div>
      <p v-if="soft" class="mt-3 text-sm text-muted">{{ d.soft }}</p>
      <UButton
        :label="`${d.download}, ${plan.w} × ${plan.h}`"
        icon="i-lucide-download"
        color="neutral"
        variant="outline"
        size="md"
        class="mt-4 w-fit"
        :loading="busy"
        @click="take"
      />
      <p v-if="failed" role="alert" class="mt-2 text-sm text-error">{{ d.failed }}</p>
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
