<script setup lang="ts">
// The studio: choose a brand, a drawing and a size, look, take the file. Each panel holds one choice, the drawings are in app/brand.
import type { Platform } from '~/brand/app-icons'
import type { Owner } from '~/brand/bundle'
import {
  fileTypesOf,
  isVector,
  needsEngine,
  pickScene,
  resetWords,
  signOfChoice,
  startChoices,
  surprise,
  wear,
  type FileType,
  type Subject,
} from '~/brand/choices'
import { isThemed, themeOf } from '~/brand/dress'
import { arts, CORAL, COBALT, NAVY } from '~/brand/flat/art'
import { scenes, type Banner, type Icon, type Size } from '~/brand/model'
import { appPack, brandPack, oneFile, sizesPack, type Workshop } from '~/brand/packs'
import { forgetPictures } from '~/brand/pictures'
import { jobZoom, type Press } from '~/brand/press'
import { createPreview } from '~/brand/preview'
import type { FlatIcon } from '~/brand/vector'

const { lang } = useSite()
const { look } = useLook()
const text = computed(() => studioText[lang.value])
const OWNERS = { moncef: 'Moncef AOUDIA', maidaf: 'MAIDAF' } as const
const OWNER_PICTURES = { moncef: '/images/avatar.webp', maidaf: '/images/brand/maidaf/icon.svg' } as const

const owner = useState<Owner>('studio-owner', () => 'moncef')
const own = computed(() => owner.value === 'maidaf')
const kind = ref<StudioKind>('banner')
const subject = computed<Subject>(() => ({ who: owner.value, what: kind.value }))
const choices = reactive(startChoices(text.value))
/** The words of the brand that is shown. */
const words = computed(() => (own.value ? choices.flat : choices.banner))
const ideas = computed(() =>
  own.value ? text.value.maidaf.titles : scenes.map((scene) => text.value.scenes[scene].title),
)
const calls = computed(() => (own.value ? text.value.maidaf.calls : text.value.calls))
const scene = computed({
  get: () => choices.banner.scene,
  set: (name: Banner['scene']) => pickScene(choices, text.value, name),
})
const sceneList = computed(() => scenes.map((id) => ({ id, name: text.value.scenes[id].name })))
const artList = computed(() => arts.map((id) => ({ id, name: text.value.arts[id] })))
const dress = computed(() => choices.dress[owner.value])
/** The banner and the icon each keep their face and their colour. */
const faced = computed(() => (kind.value === 'icon' ? choices.icon : choices.banner))
const tint = computed({
  get: () => (isThemed(dress.value) ? undefined : (kind.value === 'icon' ? choices.flatIcon : choices.flat).tint),
  // To choose a colour is to leave the theme.
  set: (name: FlatIcon['tint'] | undefined) => {
    if (!name) return
    choices.dress.maidaf.theme = 'own'
    if (kind.value === 'icon') choices.flatIcon.tint = name
    else if (name !== 'none') choices.flat.tint = name
  },
})

const ground = computed({
  get: () => (isThemed(dress.value) ? undefined : choices.icon.ground),
  set: (name: Icon['ground'] | undefined) => {
    if (!name) return
    choices.dress.moncef.theme = 'own'
    choices.icon.ground = name
  },
})

const chosen = reactive<Record<StudioKind, string>>({
  banner: 'linkedin',
  icon: 'linkedin',
  wall: 'iphone',
  sign: 'square',
})
const custom = reactive({ w: 1600, h: 600 })
const guides = ref(true)
const format = computed(() => formats[kind.value].find(({ id }) => id === chosen[kind.value]))
const bound = (value: number) => Math.round(Math.max(16, Math.min(4096, Number(value) || 16)))
const size = computed<Size & { id: string; max?: number }>(
  () => format.value ?? { id: 'custom', w: bound(custom.w), h: bound(kind.value === 'icon' ? custom.w : custom.h) },
)
/** A network cuts the square in a circle; a phone cuts its own icon alone. */
const cropped = computed(() => {
  const { shape } = own.value ? choices.flatIcon : choices.icon
  return kind.value === 'icon' && guides.value && shape === 'square' && format.value?.group === 'net'
})
const stageLabel = computed(() => {
  const subjectName = own.value ? text.value.kinds.icon : text.value.subjects[choices.icon.subject]
  const shown = { icon: subjectName, sign: signOfChoice(choices, owner.value).name[lang.value] }[kind.value as string]
  return `${text.value.preview}: ${OWNERS[owner.value]}, ${shown ?? words.value.title}, ${size.value.w} × ${size.value.h}`
})

const types = computed(() => fileTypesOf(choices, subject.value, size.value))
const wanted = ref<FileType>('png')
const type = computed({
  get: () => (types.value.includes(wanted.value) ? wanted.value : 'png'),
  set: (name: FileType) => {
    wanted.value = name
  },
})
const svgNote = computed(() => {
  if (!types.value.includes('svg')) return
  return isVector(choices, subject.value, size.value) ? text.value.vector : text.value.letters
})

const stage = useTemplateRef<{ canvas: HTMLCanvasElement | null }>('stage')
const thumbs = useTemplateRef<{ canvases: HTMLCanvasElement[] | null }>('thumbs')
const failed = ref(false)
const ready = ref(false)
const flawed = ref(false)
const busy = ref('')
const engine = computed(() => needsEngine(subject.value))
const off = computed(() => (!ready.value && engine.value) || Boolean(busy.value))
const press: Press = { choices }
const editor = useBrandEditor(choices, subject)
const edit = computed(() => editorText[lang.value])
const PALETTES = {
  moncef: ['#ffffff', '#020618', '#ff6900', '#2b7fff', '#ffd9bd', '#c9deff'],
  maidaf: ['#ffffff', NAVY, COBALT, CORAL, '#9cf0c4', '#f4f5ff'],
}
/** The colours to choose from: the palette of the brand, then the ones of the theme. */
const colors = computed(() => {
  const theme = isThemed(dress.value) ? themeOf(dress.value) : undefined
  return [...new Set([...PALETTES[owner.value], ...(theme ? [...theme.colors, theme.accent] : [])])]
})
const zoom = computed(() => jobZoom(press, { ...subject.value, size: size.value }))
/** What a drawing wears without a theme. */
const without = computed(() => {
  if (kind.value === 'sign') return { name: edit.value.noTheme, icon: 'i-lucide-ban' }
  return own.value
    ? { name: edit.value.ownTint, icon: 'i-lucide-palette' }
    : { name: edit.value.ownTheme, icon: 'i-lucide-sun-moon' }
})
const { order } = useStudioOrder()
function obey() {
  const { value: next } = order
  if (!next) return
  order.value = undefined
  owner.value = next.who
  if (!next.sign) return
  kind.value = 'sign'
  const { file, dress: look, w, h } = next.sign
  choices.sign[next.who] = file
  choices.dress[next.who] = look
  chosen.sign = 'custom'
  Object.assign(custom, { w, h })
}
watch(order, obey)
const { badPhoto, addPhoto, paste, shortcut } = useEditorInput(editor)
const { refresh, stop } = createPreview(
  press,
  () => ({
    ...subject.value,
    text: text.value,
    size: size.value,
    stage: stage.value?.canvas,
    thumbs: thumbs.value?.canvases,
  }),
  {
    drawn(frames) {
      editor.frames.value = frames
    },
    fail() {
      flawed.value = true
    },
  },
)
let gone = false
onMounted(async () => {
  obey() // Not before: the page from the server shows a banner.
  choices.light = { ...look.value } // Not before: the page from the server has the default light.
  void editor.begin()
  if (!engine.value) refresh()
  const { createStudio } = await import('~/brand/studio')
  const made = await createStudio().catch(() => undefined)
  if (gone) {
    made?.dispose()
    return
  }
  if (!made) {
    failed.value = true
    return
  }
  press.studio = made
  ready.value = true
  refresh()
})
onBeforeUnmount(() => {
  gone = true
  stop()
  press.studio?.dispose()
  forgetPictures()
})
watch([subject, choices, size], refresh, { deep: true, flush: 'post' })
watch(look, (value) => {
  choices.light = { ...value }
})

/** Draws, saves the file, and says when it did not work. */
async function run(work: (shop: Workshop) => Promise<{ blob: Blob; name: string }>) {
  if (busy.value) return
  busy.value = text.value.busy
  flawed.value = false
  await new Promise((next) => setTimeout(next, 30))
  const progress = (done: number, all: number) => {
    busy.value = text.value.progress(done, all)
  }
  try {
    const { blob, name } = await work({ press, lang: lang.value, progress })
    saveFile(blob, name)
  } catch {
    flawed.value = true
  } finally {
    busy.value = ''
  }
}
const takeOne = () =>
  run((shop) => oneFile(shop, { ...subject.value, size: size.value, id: size.value.id }, type.value))
const takeSizes = () => run((shop) => sizesPack(shop, subject.value, type.value))
const takeApp = (list: readonly Platform[]) => run((shop) => appPack(shop, owner.value, list))
const takeBrands = (owners: Owner[]) => run((shop) => brandPack(shop, owners))
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- Shortcuts of the whole studio: a button does the same for each. -->
  <div @keydown="shortcut" @paste="paste">
    <p class="max-w-3xl text-lg text-toned">{{ text.intro }}</p>
    <p v-if="failed && engine" class="pane r-pane mt-6 p-6">{{ text.failed }}</p>
    <p v-if="flawed" class="pane r-pane mt-6 p-6" role="alert">{{ text.flawed }}</p>
    <BrandSegments v-model="owner" :label="text.owner" :names="OWNERS" :pictures="OWNER_PICTURES" class="mt-6 w-fit" />
    <div v-if="!failed || !engine" id="editor" class="studio mt-5">
      <BrandEditorBar
        :owner="owner"
        :past="editor.counts.value.past"
        :future="editor.counts.value.future"
        class="wide"
        @undo="editor.undo"
        @redo="editor.redo"
        @restart="editor.restart"
        @text="editor.addText(edit.newText)"
        @photo="addPhoto"
        @sign="editor.addSign"
        @shape="editor.addShape"
      />
      <p v-if="badPhoto" class="pane r-pane wide p-4" role="alert">{{ edit.badPhoto }}</p>
      <BrandStage
        ref="stage"
        :label="stageLabel"
        :kind="kind"
        :size="size"
        :hides="guides && kind !== 'icon' ? format : undefined"
        :picture="own ? '/images/brand/maidaf/icon.svg' : '/images/avatar-large.webp'"
        :cropped="cropped"
        :drop="edit.drop"
        class="wide"
        @photo="addPhoto"
        ><BrandHandles
          v-model:chosen="editor.chosen.value"
          :frames="editor.frames.value"
          :layers="editor.layers.value"
          :full="size"
          :zoom="zoom"
          @place="editor.change"
          @remove="editor.remove"
      /></BrandStage>
      <BrandToolbar
        v-model:kind="kind"
        v-model:type="type"
        :size="size"
        :format="format"
        :types="types"
        :off="off"
        :busy="busy"
        class="wide"
        @surprise="surprise(choices, text, subject)"
        @take="takeOne"
      />
      <BrandLayers
        :editor="editor"
        :owner="owner"
        :icon="kind === 'icon' || kind === 'sign'"
        :colors="colors"
        class="wide"
      />
      <BrandThemes
        :dress="dress"
        :own="without"
        class="wide"
        @theme="wear(choices, subject, $event)"
        @pattern="dress.pattern = $event"
      />
      <BrandPacks
        :kind="kind"
        :owner="OWNERS[owner]"
        :off="off"
        :busy="busy"
        class="wide"
        @app="takeApp"
        @sizes="takeSizes"
        @brand="takeBrands([owner])"
        @both="takeBrands(['moncef', 'maidaf'])"
      />
      <BrandWords
        v-if="kind === 'banner' || (kind === 'wall' && choices.talk)"
        v-model:title="words.title"
        v-model:line="words.line"
        v-model:call="words.call"
        v-model:mine="choices.mine"
        :ideas="ideas"
        :calls="calls"
        class="wide"
        @reset="resetWords(choices, text, owner)"
      />
      <BrandSigns v-if="kind === 'sign'" v-model="choices.sign[owner]" :owner="owner" class="wide" />
      <template v-else-if="kind !== 'icon'">
        <BrandScenes
          v-if="own"
          ref="thumbs"
          v-model="choices.flat.art"
          :title="text.art"
          :list="artList"
          class="wide"
        />
        <BrandScenes v-else ref="thumbs" v-model="scene" :title="text.scene" :list="sceneList" class="wide" />
      </template>
      <BrandSizes
        v-model:chosen="chosen[kind]"
        v-model:width="custom.w"
        v-model:height="custom.h"
        v-model:talk="choices.talk"
        v-model:room="choices.room"
        v-model:guides="guides"
        :kind="kind"
        :note="svgNote"
      />
      <template v-if="kind === 'sign'" /><BrandTints
        v-else-if="own"
        v-model:tint="tint"
        v-model:shape="choices.flatIcon.shape"
        :kind="kind"
      />
      <template v-else>
        <BrandLight v-model="choices.light" />
        <BrandIconLook
          v-if="kind === 'icon'"
          v-model:subject="choices.icon.subject"
          v-model:ground="ground"
          v-model:shape="choices.icon.shape"
        />
        <BrandMoods v-model="faced.mood" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.studio {
  scroll-margin-top: 6rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}
@media (min-width: 1024px) {
  .studio {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .wide {
    grid-column: 1 / -1;
  }
}
/* What the panels share. */
:deep(h3) {
  margin-bottom: 0.75rem;
  font-weight: 650;
  color: var(--ui-text-highlighted);
}
:deep(.card) {
  padding: 1.25rem 1.5rem 1.5rem;
}
:deep(.chips) {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
:deep(.field) {
  display: grid;
  gap: 0.35rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-toned);
}
:deep(.checks) {
  background: repeating-conic-gradient(#94a3b833 0 25%, #ffffff80 0 50%) 0 0 / 1.5rem 1.5rem;
}
</style>
