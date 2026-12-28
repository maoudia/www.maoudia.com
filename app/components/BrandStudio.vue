<script setup lang="ts">
// The studio: choose a brand, a drawing and a size, look, take the file. Each panel holds one choice, the drawings are in app/brand.
import type { Platform } from '~/brand/app-icons'
import type { Owner } from '~/brand/bundle'
import {
  fileTypesOf,
  pickScene,
  resetWords,
  startChoices,
  surprise,
  vectorOf,
  type FileType,
  type Subject,
} from '~/brand/choices'
import { arts } from '~/brand/flat/art'
import { scenes, type Banner, type Size } from '~/brand/model'
import { appPack, brandPack, oneFile, sizesPack, type Workshop } from '~/brand/packs'
import type { Press } from '~/brand/press'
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
/** The banner and the icon each keep their face and their colour. */
const faced = computed(() => (kind.value === 'icon' ? choices.icon : choices.banner))
const tint = computed({
  get: () => (kind.value === 'icon' ? choices.flatIcon : choices.flat).tint,
  set: (name: FlatIcon['tint']) => {
    if (kind.value === 'icon') choices.flatIcon.tint = name
    else if (name !== 'none') choices.flat.tint = name
  },
})

const chosen = reactive<Record<StudioKind, string>>({ banner: 'linkedin', icon: 'linkedin', wall: 'iphone' })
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
  const shown = kind.value === 'icon' ? subjectName : words.value.title
  return `${text.value.preview}: ${OWNERS[owner.value]}, ${shown}, ${size.value.w} × ${size.value.h}`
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
  return vectorOf(choices, subject.value, size.value) ? text.value.vector : text.value.letters
})

const stage = useTemplateRef<{ canvas: HTMLCanvasElement | null }>('stage')
const thumbs = useTemplateRef<{ canvases: HTMLCanvasElement[] | null }>('thumbs')
const failed = ref(false)
const ready = ref(false)
const flawed = ref(false)
const busy = ref('')
const off = computed(() => (!ready.value && !own.value) || Boolean(busy.value))
const press: Press = { choices }
const { refresh, stop } = createPreview(
  press,
  () => ({
    ...subject.value,
    text: text.value,
    size: size.value,
    stage: stage.value?.canvas,
    thumbs: thumbs.value?.canvases,
  }),
  () => {
    flawed.value = true
  },
)
let gone = false
onMounted(async () => {
  choices.light = { ...look.value } // Not before: the page from the server has the default light.
  if (own.value) refresh()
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
  <div>
    <p class="max-w-3xl text-lg text-toned">{{ text.intro }}</p>
    <p v-if="failed && !own" class="pane r-pane mt-6 p-6">{{ text.failed }}</p>
    <p v-if="flawed" class="pane r-pane mt-6 p-6" role="alert">{{ text.flawed }}</p>
    <BrandSegments v-model="owner" :label="text.owner" :names="OWNERS" :pictures="OWNER_PICTURES" class="mt-6 w-fit" />
    <div v-if="!failed || own" class="studio mt-5">
      <BrandStage
        ref="stage"
        :label="stageLabel"
        :kind="kind"
        :size="size"
        :hides="guides && kind !== 'icon' ? format : undefined"
        :picture="own ? '/images/brand/maidaf/icon.svg' : '/images/avatar-large.webp'"
        :cropped="cropped"
        class="wide"
      />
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
      <template v-if="kind !== 'icon'">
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
      <BrandTints v-if="own" v-model:tint="tint" v-model:shape="choices.flatIcon.shape" :kind="kind" />
      <template v-else>
        <BrandLight v-model="choices.light" />
        <BrandIconLook
          v-if="kind === 'icon'"
          v-model:subject="choices.icon.subject"
          v-model:ground="choices.icon.ground"
          v-model:shape="choices.icon.shape"
        />
        <BrandMoods v-model="faced.mood" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.studio {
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
