<script setup lang="ts">
// One sign of the brand: choose what is behind it, a width and a file, see it at once, take it.
import { themeOf } from '~/brand/dress'
import { groundShapes, svgBox, svgUrl } from '~/brand/ground'
import { markFile } from '~/brand/mark-file'

const props = defineProps<{ one: Mark; ground: string }>()
const { lang } = useSite()
const text = computed(() => brandText[lang.value])
const id = useId()
const edit = computed(() => editorText[lang.value])
const { send } = useStudioOrder()
/** A colour, `none`, or `theme-` and the id of a theme. */
/** An icon starts as it is. Then the background fills it, or goes around it. */
const ground = ref(props.one.tile ? 'none' : props.ground)
const place = ref<'inside' | 'around'>('inside')
const inside = computed(() => Boolean(props.one.tile) && place.value === 'inside')
const worn = themes.find(({ id: name }) => props.ground === `theme-${name}`)
const pattern = ref<Pattern>(worn?.pattern ?? 'glow')
const dress = computed(() => ({ theme: ground.value.replace('theme-', ''), pattern: pattern.value }))
const themed = computed(() => ground.value.startsWith('theme-'))
const own = ref('#7c3aed')
const width = ref<number | 'own'>(1024)
const mine = ref(800)
const type = ref<'svg' | 'png' | 'webp' | 'jpg'>(props.one.type === 'SVG' ? 'svg' : 'png')
const failed = ref(false)
const busy = ref(false)
const plain = (value: string, name: string) => ({ value, name, label: name, dot: value })
/** The colours of a theme as two lights on its ground, like its background. */
const themeChoice = ({ id: name, name: names, colors: [first, second, third] }: Theme) => ({
  value: `theme-${name}`,
  name: names[lang.value],
  label: `${edit.value.themes}: ${names[lang.value]}`,
  dot: `radial-gradient(circle at 15% 10%, ${second}, transparent 65%), radial-gradient(circle at 90% 95%, ${third}, transparent 60%), ${first}`,
})
/** A row of light ones, a row of dark ones that ends with the colour of the person, then the journey. */
const grounds = computed(() => [
  {
    ...plain('none', inside.value ? text.value.original : text.value.none),
    dot: inside.value ? `url("${props.one.file}") center / cover` : undefined,
  },
  plain('#ffffff', lang.value === 'fr' ? 'Blanc' : 'White'),
  ...themes.filter(({ dark, path }) => !path && !dark).map(themeChoice),
  plain('#020618', lang.value === 'fr' ? 'Encre' : 'Ink'),
  ...themes.filter(({ dark, path }) => !path && dark).map(themeChoice),
])
const journey = computed(() => themes.filter(({ path }) => path).map(themeChoice))
const groundName = computed(
  () => [...grounds.value, ...journey.value].find(({ value }) => value === ground.value)?.name ?? text.value.own,
)
function choose(value: string) {
  ground.value = value
  const theme = themes.find(({ id: name }) => value === `theme-${name}`)
  if (theme) pattern.value = theme.pattern
}
/** A JPG has no transparency, even in the corners of an icon. */
const types = computed(() =>
  (['svg', 'png', 'webp', 'jpg'] as const).filter(
    (name) =>
      (name !== 'svg' || props.one.type === 'SVG') && (name !== 'jpg' || (ground.value !== 'none' && !inside.value)),
  ),
)
watch(types, (list) => {
  if (!list.includes(type.value)) type.value = 'png'
})
const wide = computed(() => markWidth(width.value === 'own' ? mine.value : width.value))
/** What stays in front of the background that fills the icon. */
const front = computed(() => (inside.value && ground.value !== 'none' ? props.one.tile : undefined))
const dark = computed(() => ground.value !== 'none' && themeOf(dress.value).dark)
const picture = computed(() => {
  const { value: tile } = front
  return tile ? (dark.value && tile.onDark) || tile.file : (props.one.full ?? props.one.file)
})
const plan = computed<MarkPlan>(() =>
  front.value ? tilePlan(front.value, wide.value) : markPlan(props.one, wide.value, ground.value !== 'none'),
)
const soft = computed(() =>
  front.value
    ? plan.value.dw > (front.value.real ?? Infinity)
    : markSoft(props.one, wide.value, ground.value !== 'none'),
)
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
/** The background of a theme, as it is in the file. */
const shapes = computed(() => groundShapes(themeOf(dress.value), pattern.value, plan.value))
const paint = computed(() => {
  if (themed.value) return `url("${svgUrl(svgBox(plan.value, shapes.value))}") 0 0 / 100% 100%`
  return ground.value === 'none' ? undefined : ground.value
})
/** Opens the same sign, on the same background and in the same size, in the editor. */
function open() {
  const { file } = props.one
  const { w, h } = plan.value
  const look =
    ground.value === 'none'
      ? { theme: 'own', pattern: pattern.value }
      : { ...dress.value, ...(!themed.value && { pattern: 'plain' as const }) }
  const who = file.includes('/maidaf/') ? 'maidaf' : 'moncef'
  // The background of an icon is the one of the studio: each part can move.
  send(inside.value ? { who, icon: { dress: look, w } } : { who, sign: { file, dress: look, w, h } })
}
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
    const order = {
      file: picture.value,
      plan: plan.value,
      ground: themed.value ? shapes.value : ground.value,
      type: type.value,
    }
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
        :style="{
          background: paint,
          aspectRatio: `${plan.w} / ${plan.h}`,
          '--ratio': plan.w / plan.h,
          borderRadius: plan.round && `${(plan.round / plan.w) * 100}%`,
        }"
      >
        <img
          :src="front ? picture : (props.one.see ?? props.one.file)"
          :alt="props.one.name[lang]"
          loading="lazy"
          :style="at"
        />
      </div>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="display text-xl">{{ props.one.name[lang] }}</h3>
      <p class="mt-1.5 mb-4 text-sm text-toned">{{ props.one.use[lang] }}</p>
      <p class="mt-auto mb-2.5 text-sm text-toned">
        {{ text.ground }} <b class="ml-1 font-semibold text-highlighted">{{ groundName }}</b>
      </p>
      <BrandSegments
        v-if="props.one.tile"
        v-model="place"
        :label="text.ground"
        :names="{ inside: text.inside, around: text.around }"
        class="mb-3 w-fit"
      />
      <div class="dots" role="group" :aria-label="text.ground">
        <button
          v-for="choice in grounds"
          :key="choice.value"
          type="button"
          class="dot"
          :class="!choice.dot && 'clear'"
          :style="{ background: choice.dot }"
          :aria-label="choice.label"
          :aria-pressed="ground === choice.value"
          @click="choose(choice.value)"
        />
        <label class="dot wheel" :class="ground === own && 'on'"
          ><input v-model="own" type="color" :aria-label="text.own" @input="ground = own" @click="ground = own"
        /></label>
        <button
          v-for="choice in journey"
          :key="choice.value"
          type="button"
          class="dot"
          :style="{ background: choice.dot }"
          :aria-label="choice.label"
          :aria-pressed="ground === choice.value"
          @click="choose(choice.value)"
        />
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
      <label v-if="themed" :for="`${id}p`" class="field mt-2 w-fit text-sm"
        ><span>{{ edit.pattern }}</span
        ><select :id="`${id}p`" v-model="pattern">
          <option v-for="name in patterns" :key="name" :value="name">{{ edit.patterns[name] }}</option>
        </select></label
      >
      <p v-if="soft" class="mt-3 text-sm text-muted">{{ text.soft }}</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <UButton
          :label="`${text.download}, ${plan.w} × ${plan.h}`"
          icon="i-lucide-download"
          color="neutral"
          variant="outline"
          :loading="busy"
          @click="take"
        /><UButton
          :label="edit.edit"
          icon="i-lucide-pencil-ruler"
          color="neutral"
          variant="ghost"
          :aria-label="`${edit.edit}: ${props.one.name[lang]}`"
          @click="open"
        />
      </div>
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
.dots {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 2.25rem));
  gap: 0.6rem;
}
.dot {
  position: relative;
  aspect-ratio: 1;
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
