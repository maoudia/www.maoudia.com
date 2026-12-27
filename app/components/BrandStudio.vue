<script setup lang="ts">
// The studio: choose a brand, a drawing and a size, look, take the file. Its light starts as the one of the site, then has its own life.
import { moods, scenes, type Banner, type Icon, type Size, type Studio, type Word } from '~/brand/studio'
import {
  arts,
  flatBanner,
  flatFont,
  flatIcon,
  paintFlat,
  ringsIcon,
  svgOf,
  svgOver,
  tints,
  type Drawing,
  type FlatBanner,
  type FlatIcon,
} from '~/brand/vector'
import { companions, pieces, platforms, type File, type Platform } from '~/brand/app-icons'
import { appOf, bytesOf, guideTo, originals, readme, type Owner } from '~/brand/bundle'
import { zip } from '~/brand/zip'

const { lang, t } = useSite()
const { look } = useLook()
const d = computed(() => studioText[lang.value])
const owner = useState<Owner>('studio-owner', () => 'moncef')
const own = computed(() => owner.value === 'maidaf')
const OWNERS = { moncef: 'Moncef AOUDIA', maidaf: 'MAIDAF' } as const
const kind = ref<StudioKind>('banner')
const light = ref<Look>({ ...defaultLook })
const words = (scene: Banner['scene']) => {
  const { title, line } = d.value.scenes[scene]
  return { title, line }
}
const banner = ref<Omit<Banner, 'look'>>({ scene: 'duo', mood: 'wink', ...words('duo'), call: d.value.calls[0]! })
/** The person wrote their own words: a new scene keeps them. */
const mine = ref(false)
const wordsFor = (scene: Banner['scene']) =>
  mine.value ? { title: banner.value.title, line: banner.value.line } : words(scene)
const icon = ref<Omit<Icon, 'look'>>({ subject: 'symbiose', ground: 'duo', shape: 'square', mood: 'wink' })
const flat = ref<FlatBanner>({
  art: 'mark',
  tint: 'blue',
  title: d.value.maidaf.titles[0]!,
  line: d.value.maidaf.line,
  call: d.value.maidaf.calls[0]!,
})
const flatIcons = ref<FlatIcon>({ tint: 'blue', shape: 'square' })
/** The words of the brand that is shown. */
const text = computed(() => (own.value ? flat.value : banner.value))
const shape = computed(() => (own.value ? flatIcons.value : icon.value))
/** A wallpaper has no words, unless a person wants them. */
const talk = ref(false)
const quiet = <T extends { title: string; line: string; call: string }>(piece: T, which: StudioKind): T =>
  which === 'wall' && !talk.value ? { ...piece, title: '', line: '', call: '' } : piece
const chosen = reactive<Record<StudioKind, string>>({ banner: 'linkedin', icon: 'linkedin', wall: 'iphone' })
const custom = reactive({ w: 1600, h: 600 })
const guides = ref(true)
/** The profile picture covers a corner of some banners. */
const room = ref(true)
const list = computed(() => formats[kind.value])
const groups = computed(() =>
  [...new Set(list.value.map((one) => one.group))].map((id) => ({
    id: id as keyof typeof d.value.groups,
    list: list.value.filter((one) => one.group === id),
  })),
)
const format = computed(() => list.value.find((one) => one.id === chosen[kind.value]))
const bound = (value: number) => Math.round(Math.max(16, Math.min(4096, Number(value) || 16)))
const size = computed<Size & { id: string; max?: number }>(
  () =>
    format.value ?? { id: 'custom', w: bound(custom.w), h: kind.value === 'icon' ? bound(custom.w) : bound(custom.h) },
)
const dials = computed(() => [
  {
    key: 'hour' as const,
    max: 24,
    step: 0.25,
    icon: isNight(light.value.hour) ? 'i-lucide-moon' : 'i-lucide-sun',
    tone: 'oklch(0.76 0.16 68)',
    value: `${String(Math.floor(light.value.hour) % 24).padStart(2, '0')}:${String(Math.floor((light.value.hour % 1) * 60)).padStart(2, '0')}`,
  },
  {
    key: 'hue' as const,
    max: 360,
    step: 5,
    icon: 'i-lucide-palette',
    tone: 'rainbow',
    value: `${Math.round(light.value.hue)}°`,
  },
])
const moodName = (mood: string) => brand.assistant.find((one) => one.file.includes(`/${mood}.`))!.name[lang.value]
const set = (part: Partial<Look>) => {
  light.value = { ...light.value, ...part }
}

const stage = useTemplateRef('stage')
const minis = useTemplateRef('minis')
const flats = useTemplateRef('flats')
const failed = ref(false)
const ready = ref(false)
const busy = ref('')
const flawed = ref(false)
let studio: Studio | undefined
let gone = false
let frame = 0
let later: ReturnType<typeof setTimeout> | undefined
let turn = 0

/** The drawing as a vector, when it is one: all of MAIDAF, and the two rings. */
function vectorOf(who: Owner, what: StudioKind, one: Size): Drawing | undefined {
  if (who === 'maidaf')
    return what === 'icon'
      ? flatIcon(flatIcons.value, one)
      : flatBanner(quiet(flat.value, what), room.value ? one : { ...one, photo: undefined })
  const { subject, ground } = icon.value
  if (what === 'icon' && subject === 'rings' && ground !== 'sky')
    return ringsIcon(one.layer ? 'none' : one.solid ? 'duo' : ground, icon.value.shape, one)
}
/** A banner with words has an SVG too: its letters are vectors, above the picture of the scene. */
const lettered = (who: Owner, what: StudioKind) => {
  if (who === 'maidaf' || what === 'icon') return false
  const { title, line, call } = quiet(banner.value, what)
  return Boolean(title || line || call)
}
async function paint(
  target: HTMLCanvasElement,
  one: Size,
  scale = 1,
  who = owner.value,
  what = kind.value,
  aside?: Word[],
) {
  if (who === 'maidaf') {
    await flatFont()
    await paintFlat(target, vectorOf(who, what, one)!, scale)
    return
  }
  if (what === 'icon') studio!.icon(target, { ...icon.value, look: light.value }, one)
  else
    studio!.banner(
      target,
      { ...quiet(banner.value, what), look: light.value },
      room.value ? one : { ...one, photo: undefined },
      scale,
      aside,
    )
}
function refresh() {
  cancelAnimationFrame(frame)
  // The preview has the pixels of the screen; the file has the official size.
  frame = requestAnimationFrame(async () => {
    const target = stage.value
    const mark = ++turn
    if (!target || (!studio && !own.value)) return
    const { w, h } = size.value
    const scale = Math.min(
      2600 / Math.max(w, h),
      Math.max(0.2, (target.clientWidth * Math.min(2, devicePixelRatio)) / w),
    )
    // MAIDAF is drawn aside: a slow picture never covers a newer one.
    if (!own.value) {
      await paint(target, size.value, scale)
      return
    }
    const aside = document.createElement('canvas')
    await paint(aside, size.value, scale).catch(() => {
      flawed.value = true
    })
    if (mark === turn) {
      target.width = aside.width
      target.height = aside.height
      target.getContext('2d')!.drawImage(aside, 0, 0)
    }
  })
  clearTimeout(later)
  later = setTimeout(small, 350)
}
/** The drawings to choose from, in the light of the moment. */
async function small() {
  if (own.value) {
    for (const [i, art] of arts.entries()) {
      const target = flats.value?.[i]
      if (target)
        await flatFont()
          .then(() => paintFlat(target, flatBanner({ ...flat.value, art, call: '' }, { w: 480, h: 240 })))
          .catch(() => {})
    }
    return
  }
  for (const [i, scene] of scenes.entries()) {
    const target = minis.value?.[i]
    if (!studio || !target) return
    studio.banner(
      target,
      { ...banner.value, scene, ...wordsFor(scene), call: '', look: light.value },
      { w: 480, h: 240 },
    )
    await new Promise((done) => setTimeout(done, 30))
  }
}
onMounted(async () => {
  light.value = { ...look.value } // Not before: the page from the server has the default light.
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
  studio = made
  ready.value = true
  refresh()
})
onBeforeUnmount(() => {
  gone = true
  cancelAnimationFrame(frame)
  clearTimeout(later)
  studio?.dispose()
})
watch([owner, kind, light, banner, icon, flat, flatIcons, size, room, talk], refresh, { deep: true, flush: 'post' })
watch(look, (value) => {
  light.value = { ...value }
})
function pick(scene: Banner['scene']) {
  banner.value = { ...banner.value, scene, ...wordsFor(scene) }
}
function surprise() {
  const any = <T,>(all: readonly T[]) => all[Math.floor(Math.random() * all.length)]!
  const colors = Object.keys(tints) as (keyof typeof tints)[]
  if (own.value) {
    if (kind.value === 'icon') flatIcons.value = { ...flatIcons.value, tint: any(colors) }
    else
      flat.value = {
        ...flat.value,
        art: any(arts),
        tint: any(colors),
        title: mine.value ? flat.value.title : any(d.value.maidaf.titles),
      }
    return
  }
  light.value = { ...light.value, hour: Math.random() * 24, hue: Math.random() < 0.5 ? 0 : Math.random() * 360 }
  if (kind.value === 'icon')
    icon.value = {
      ...icon.value,
      subject: any(['symbiose', 'portrait', 'rings'] as const),
      ground: any(['duo', 'sky'] as const),
      mood: any(moods),
    }
  else {
    pick(any(scenes))
    banner.value.mood = any(moods)
    banner.value.call = any(d.value.calls)
  }
}
const ideas = computed(() => (own.value ? d.value.maidaf.titles : scenes.map((scene) => d.value.scenes[scene].title)))
const calls = computed(() => (own.value ? d.value.maidaf.calls : d.value.calls))
function reset() {
  mine.value = false
  if (own.value) Object.assign(flat.value, { title: d.value.maidaf.titles[0], line: d.value.maidaf.line })
  else pick(banner.value.scene)
}

/** The kinds of file that make sense for this drawing. */
const vector = computed(() => Boolean(vectorOf(owner.value, kind.value, size.value)))
const clear = computed(
  () =>
    kind.value === 'icon' &&
    (shape.value.shape !== 'square' ||
      size.value.layer ||
      (own.value ? flatIcons.value.tint : icon.value.ground) === 'none'),
)
const kinds = computed(() => [
  ...(vector.value || lettered(owner.value, kind.value) ? (['svg'] as const) : []),
  'png' as const,
  'webp' as const,
  ...(clear.value ? [] : (['jpg'] as const)),
])
const wanted = ref<'svg' | 'png' | 'webp' | 'jpg'>('png')
const type = computed(() => (kinds.value.includes(wanted.value) ? wanted.value : 'png'))

const KIND_ICONS = {
  banner: 'i-lucide-gallery-horizontal',
  icon: 'i-lucide-app-window',
  wall: 'i-lucide-smartphone',
} as const
const FOLDERS = { banner: 'banners', icon: 'icons', wall: 'wallpapers' } as const
const drawingName = (who: Owner, what: StudioKind) =>
  what === 'icon'
    ? who === 'maidaf'
      ? flatIcons.value.tint
      : icon.value.subject
    : who === 'maidaf'
      ? flat.value.art
      : banner.value.scene
async function make(one: Size & { max?: number }, as: typeof wanted.value, who = owner.value, what = kind.value) {
  if (as === 'svg' && lettered(who, what)) {
    const picture = document.createElement('canvas')
    const aside: Word[] = []
    await paint(picture, one, 2, who, what, aside)
    return { blob: new Blob([await svgOver(picture, aside, one)], { type: 'image/svg+xml' }), type: 'svg' }
  }
  if (as === 'svg')
    return { blob: new Blob([await svgOf(vectorOf(who, what, one)!)], { type: 'image/svg+xml' }), type: 'svg' }
  const target = document.createElement('canvas')
  await paint(target, one, 1, who, what)
  return fileOf(target, one.max, as)
}
async function run(work: () => Promise<void>) {
  if (busy.value) return
  busy.value = d.value.busy
  flawed.value = false
  await new Promise((done) => setTimeout(done, 30))
  try {
    await work()
  } catch {
    flawed.value = true
  } finally {
    busy.value = ''
  }
}
const one = () =>
  run(async () => {
    const { blob, type: made } = await make(size.value, type.value)
    saveFile(
      blob,
      `${nameOf(owner.value)}-${drawingName(owner.value, kind.value)}-${size.value.id}-${size.value.w}x${size.value.h}-${lang.value}.${made}`,
    )
  })
/** Every size of each kind, in one folder per kind and per group. */
async function draw(jobs: { who: Owner; what: StudioKind; folder: string; group?: string }[], as: typeof wanted.value) {
  const files: File[] = []
  const all = jobs.flatMap((job) =>
    formats[job.what].filter((one) => !job.group || one.group === job.group).map((one) => ({ ...job, one })),
  )
  for (const [i, { who, what, folder, one }] of all.entries()) {
    busy.value = d.value.progress(i + 1, all.length)
    await new Promise((done) => setTimeout(done))
    const { blob, type: made } = await make(
      one,
      as === 'svg' && !vectorOf(who, what, one) && !lettered(who, what) ? 'png' : as,
      who,
      what,
    )
    files.push({ name: `${folder}${FOLDERS[what]}/${one.group}/${one.id}.${made}`, bytes: await bytesOf(blob) })
  }
  return files
}
/** The icons of an app, in the folders its tools read. */
async function pack(who: Owner, list: readonly Platform[]) {
  const files: File[] = []
  const all = list.flatMap((platform) => pieces(platform).map((piece) => ({ platform, piece })))
  const vector = vectorOf(who, 'icon', { w: 512, h: 512 })
  const svg = vector && (await svgOf(vector))
  for (const [i, { piece }] of all.entries()) {
    busy.value = d.value.progress(i + 1, all.length)
    await new Promise((done) => setTimeout(done))
    files.push({ name: piece.name, bytes: await bytesOf((await make(piece.size, 'png', who, 'icon')).blob) })
  }
  return [...files, ...list.flatMap((platform) => companions(platform, files, { ...appOf(who), svg }))]
}
const nameOf = (who: Owner) => (who === 'maidaf' ? 'maidaf' : 'maoudia')
const app = (list: readonly Platform[]) =>
  run(async () => {
    saveFile(
      zip([guideTo(list, lang.value), ...(await pack(owner.value, list))]),
      `${nameOf(owner.value)}-app-icons${list.length > 1 ? '' : `-${{ apple: 'ios', android: 'android', web: 'web', windows: 'windows' }[list[0]!]}`}.zip`,
    )
  })
const sizes = () =>
  run(async () => {
    saveFile(
      zip(await draw([{ who: owner.value, what: kind.value, folder: '' }], type.value)),
      `${nameOf(owner.value)}-${FOLDERS[kind.value]}-${lang.value}.zip`,
    )
  })
const whole = (owners: Owner[]) =>
  run(async () => {
    const files: File[] = []
    for (const who of owners) {
      const folder = owners.length > 1 ? `${who === 'maidaf' ? 'maidaf' : 'maoudia'}/` : ''
      const kinds = ['banner', 'icon', 'wall'] as const
      const drawn = await draw(
        kinds.map((what) => ({ who, what, folder: '', group: what === 'icon' ? 'net' : undefined })),
        'png',
      )
      // The same drawings as vectors, where they are.
      if (who === 'maidaf')
        for (const what of ['banner', 'wall'] as const)
          for (const one of formats[what])
            drawn.push({
              name: `${FOLDERS[what]}/svg/${one.id}.svg`,
              bytes: await bytesOf(new Blob([await svgOf(vectorOf(who, what, one)!)])),
            })
      files.push(
        ...[
          readme(who, lang.value),
          ...drawn,
          ...(await pack(who, platforms)).map((one) => ({ ...one, name: `apps/${one.name}` })),
          ...(await originals(who)),
        ].map((one) => ({ ...one, name: folder + one.name })),
      )
    }
    saveFile(
      zip(files),
      `${owners.length > 1 ? 'maoudia-maidaf' : owners[0] === 'maidaf' ? 'maidaf' : 'maoudia'}-kit-${lang.value}.zip`,
    )
  })
const off = computed(() => (!ready.value && !own.value) || Boolean(busy.value))
const PLATFORM_ICONS = {
  apple: 'i-simple-icons-apple',
  android: 'i-simple-icons-android',
  web: 'i-lucide-globe',
  windows: 'i-lucide-monitor',
} as const
/** What the network hides, over the preview only. */
const hidden = computed(() => {
  const one = format.value
  if (!guides.value || !one || kind.value === 'icon') return
  return {
    photo: one.photo && {
      left: `${(one.photo[0] - one.photo[2]) * 100}%`,
      top: `${(one.photo[1] - (one.photo[2] * one.w) / one.h) * 100}%`,
      width: `${one.photo[2] * 200}%`,
      backgroundImage: `url(${own.value ? '/images/brand/maidaf/icon.svg' : '/images/avatar-large.webp'})`,
    },
    safe: one.safe && { width: `${one.safe[0] * 100}%`, height: `${one.safe[1] * 100}%` },
  }
})
/** A network cuts the square in a circle; a phone cuts its own icon alone. */
const cropped = computed(
  () => kind.value === 'icon' && guides.value && shape.value.shape === 'square' && format.value?.group === 'net',
)
function takeIdea(idea: string) {
  text.value.title = idea
  mine.value = true
}
</script>

<template>
  <div>
    <p class="max-w-3xl text-lg text-toned">{{ d.intro }}</p>
    <p v-if="failed && !own" class="pane r-pane mt-6 p-6">{{ d.failed }}</p>
    <p v-if="flawed" class="pane r-pane mt-6 p-6" role="alert">{{ d.flawed }}</p>
    <div class="seg mt-6 w-fit" role="group" :aria-label="d.owner">
      <button
        v-for="(name, id) in OWNERS"
        :key="id"
        type="button"
        class="part owner"
        :class="owner === id && 'key'"
        :aria-pressed="owner === id"
        @click="owner = id"
      >
        <img
          :src="id === 'maidaf' ? '/images/brand/maidaf/icon.svg' : '/images/avatar.webp'"
          alt=""
          width="24"
          height="24"
        />{{ name }}
      </button>
    </div>
    <div v-if="!failed || own" class="studio mt-5">
      <div class="view pane r-pane">
        <div
          class="frame"
          :style="{
            aspectRatio: `${size.w} / ${size.h}`,
            maxWidth: `${kind === 'icon' ? 22 : (34 * size.w) / size.h}rem`,
          }"
        >
          <canvas
            ref="stage"
            role="img"
            :aria-label="`${d.preview}: ${OWNERS[owner]}, ${kind === 'icon' ? (own ? d.kinds.icon : d.subjects[icon.subject]) : text.title}, ${size.w} × ${size.h}`"
            :class="kind === 'icon' && 'checks'"
          />
          <i v-if="cropped" class="crop" /><i v-if="hidden?.photo" class="photo" :style="hidden.photo" /><i
            v-if="hidden?.safe"
            class="safe"
            :style="hidden.safe"
          />
        </div>
      </div>
      <div class="bar">
        <div class="seg" role="group" :aria-label="d.preview">
          <button
            v-for="(name, id) in d.kinds"
            :key="id"
            type="button"
            class="part"
            :class="kind === id && 'key'"
            :aria-pressed="kind === id"
            @click="kind = id"
          >
            <UIcon :name="KIND_ICONS[id]" />{{ name }}
          </button>
        </div>
        <p class="text-sm text-toned">
          <b class="text-highlighted">{{ size.w }} × {{ size.h }}</b>
          <template v-if="format"
            >·
            <NuxtLink v-if="format.source" :to="format.source" target="_blank" class="underline underline-offset-2">{{
              d.official
            }}</NuxtLink><template v-else>{{ d.common }}</template></template
          >
        </p>
        <div class="flex flex-wrap gap-2 sm:ml-auto">
          <UButton icon="i-lucide-dices" :label="d.surprise" color="neutral" variant="outline" @click="surprise" />
          <div class="seg" role="group" :aria-label="d.file">
            <button
              v-for="name in kinds"
              :key="name"
              type="button"
              class="part"
              :class="type === name && 'key'"
              :aria-pressed="type === name"
              @click="wanted = name"
            >
              {{ name.toUpperCase() }}
            </button>
          </div>
          <UButton
            icon="i-lucide-download"
            :label="busy || d.take"
            color="neutral"
            :disabled="off"
            aria-live="polite"
            @click="one"
          />
        </div>
      </div>

      <!-- Everything at once: nobody takes forty icons one by one. -->
      <section class="wide pane r-pane card packs">
        <div>
          <h3 class="mb-1!">{{ d.packs.title }}</h3>
          <p class="text-sm text-toned">{{ kind === 'icon' ? d.packs.icon : d.packs.other }}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <template v-if="kind === 'icon'"
            ><UButton
              icon="i-lucide-folder-archive"
              :label="d.packs.all"
              color="primary"
              :disabled="off"
              @click="app(platforms)" /><UButton
              v-for="one in platforms"
              :key="one"
              :icon="PLATFORM_ICONS[one]"
              :label="d.groups[one]"
              color="neutral"
              variant="outline"
              :disabled="off"
              @click="app([one])"
          /></template>
          <UButton
            :icon="KIND_ICONS[kind]"
            :label="d.packs.kinds[kind]"
            color="neutral"
            variant="outline"
            :disabled="off"
            @click="sizes"
          /><UButton
            icon="i-lucide-package"
            :label="`${d.zipBrand} ${OWNERS[owner]}`"
            color="neutral"
            variant="outline"
            :disabled="off"
            @click="whole([owner])"
          /><UButton
            icon="i-lucide-boxes"
            :label="d.zipAll"
            color="neutral"
            variant="outline"
            :disabled="off"
            @click="whole(['moncef', 'maidaf'])"
          />
        </div>
        <p v-if="busy" class="text-sm font-semibold text-highlighted" role="status">{{ busy }}</p>
      </section>

      <section v-if="kind === 'banner' || (kind === 'wall' && talk)" class="wide pane r-pane card">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 class="mb-0!">{{ d.words }}</h3>
          <UButton
            v-if="mine"
            icon="i-lucide-undo-2"
            :label="d.reset"
            size="sm"
            color="neutral"
            variant="ghost"
            @click="reset"
          />
        </div>
        <div class="grid gap-x-6 gap-y-3 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <label class="field"
              >{{ d.title
              }}<UTextarea
                v-model="text.title"
                :rows="3"
                maxlength="120"
                autoresize
                size="xl"
                class="w-full"
                :ui="{ base: 'rounded-(--r-in) text-lg font-semibold' }"
                @update:model-value="mine = true"
            /></label>
            <p class="mt-1.5 text-sm text-muted">{{ d.titleNote }}</p>
          </div>
          <div class="grid content-start gap-3">
            <label class="field"
              >{{ d.line
              }}<UInput v-model="text.line" maxlength="90" class="w-full" @update:model-value="mine = true" /></label
            ><label class="field">{{ d.call }}<UInput v-model="text.call" maxlength="60" class="w-full" /></label>
          </div>
        </div>
        <p class="mt-4 mb-2 text-sm font-semibold text-toned">{{ d.ideas }}</p>
        <div class="chips">
          <button
            v-for="idea in ideas"
            :key="idea"
            type="button"
            class="opt"
            :class="text.title === idea && 'key'"
            :aria-pressed="text.title === idea"
            @click="takeIdea(idea)"
          >
            {{ idea.replaceAll('\n', ' ') }}
          </button>
        </div>
        <p class="mt-4 mb-2 text-sm font-semibold text-toned">{{ d.call }}</p>
        <div class="chips">
          <button
            v-for="call in [...calls, '']"
            :key="call"
            type="button"
            class="opt"
            :class="text.call === call && 'key'"
            :aria-pressed="text.call === call"
            @click="text.call = call"
          >
            {{ call || d.noCall }}
          </button>
        </div>
      </section>
      <section v-if="kind !== 'icon'" class="wide">
        <h3>{{ own ? d.art : d.scene }}</h3>
        <div v-if="own" class="scenes">
          <button
            v-for="art in arts"
            :key="art"
            type="button"
            class="scene"
            :class="flat.art === art && 'on'"
            :aria-pressed="flat.art === art"
            @click="flat.art = art"
          >
            <canvas ref="flats" width="480" height="240" aria-hidden="true" /><span>{{ d.arts[art] }}</span>
          </button>
        </div>
        <div v-else class="scenes">
          <button
            v-for="scene in scenes"
            :key="scene"
            type="button"
            class="scene"
            :class="banner.scene === scene && 'on'"
            :aria-pressed="banner.scene === scene"
            @click="pick(scene)"
          >
            <canvas ref="minis" width="480" height="240" aria-hidden="true" /><span>{{ d.scenes[scene].name }}</span>
          </button>
        </div>
      </section>
      <section class="pane r-pane card">
        <h3>{{ d.size }}</h3>
        <div v-for="group in groups" :key="group.id" class="mb-4">
          <h4>{{ d.groups[group.id] }}</h4>
          <div class="chips">
            <button
              v-for="one in group.list"
              :key="one.id"
              type="button"
              class="opt"
              :class="chosen[kind] === one.id && 'key'"
              :aria-pressed="chosen[kind] === one.id"
              @click="chosen[kind] = one.id"
            >
              <UIcon :name="one.icon" />{{ formatName(one, lang) }}<small>{{ one.w }}×{{ one.h }}</small>
            </button>
          </div>
        </div>
        <button
          type="button"
          class="opt"
          :class="chosen[kind] === 'custom' && 'key'"
          :aria-pressed="chosen[kind] === 'custom'"
          @click="chosen[kind] = 'custom'"
        >
          <UIcon name="i-lucide-ruler" />{{ d.custom }}
        </button>
        <div v-if="chosen[kind] === 'custom'" class="mt-4 flex gap-3">
          <label class="field"
            >{{ d.width }}<UInput v-model.number="custom.w" type="number" min="16" max="4096" /></label
          ><label v-if="kind !== 'icon'" class="field"
            >{{ d.height }}<UInput v-model.number="custom.h" type="number" min="16" max="4096"
          /></label>
        </div>
        <USwitch v-if="kind === 'wall'" v-model="talk" :label="d.withWords" class="mt-5" />
        <USwitch v-if="kind === 'banner' && format?.photo" v-model="room" :label="d.room" class="mt-5" /><USwitch
          v-if="kind !== 'wall'"
          v-model="guides"
          :label="d.guides"
          class="mt-3"
        />
        <p v-if="kinds.includes('svg')" class="mt-3 text-sm text-muted">{{ vector ? d.vector : d.letters }}</p>
      </section>
      <section v-if="own" class="pane r-pane card">
        <h3>{{ d.tint }}</h3>
        <div class="chips">
          <button
            v-for="(tint, id) in tints"
            :key="id"
            type="button"
            class="opt"
            :class="(kind === 'icon' ? flatIcons : flat).tint === id && 'key'"
            :aria-pressed="(kind === 'icon' ? flatIcons : flat).tint === id"
            @click="(kind === 'icon' ? flatIcons : flat).tint = id"
          >
            <i class="dot" :style="{ background: tint.ground }" />{{ d.tints[id] }}</button
          ><button
            v-if="kind === 'icon'"
            type="button"
            class="opt"
            :class="flatIcons.tint === 'none' && 'key'"
            :aria-pressed="flatIcons.tint === 'none'"
            @click="flatIcons.tint = 'none'"
          >
            <i class="dot checks" />{{ d.grounds.none }}
          </button>
        </div>
        <template v-if="kind === 'icon'"
          ><h3 class="mt-5">{{ d.shape }}</h3>
          <div class="seg w-fit" role="group" :aria-label="d.shape">
            <button
              v-for="(name, id) in d.shapes"
              :key="id"
              type="button"
              class="part"
              :class="flatIcons.shape === id && 'key'"
              :aria-pressed="flatIcons.shape === id"
              @click="flatIcons.shape = id"
            >
              {{ name }}
            </button>
          </div>
          <p class="mt-3 text-sm text-muted">{{ d.shapeNote }}</p></template
        >
      </section>
      <section v-if="!own" class="pane r-pane card">
        <h3>{{ d.look }}</h3>
        <!-- The buttons wear the material they choose, whatever the site wears. -->
        <div class="flex flex-wrap items-center justify-between gap-5" :data-material="light.material">
          <div>
            <div class="seg w-fit" role="group" :aria-label="t.look.material">
              <button
                v-for="name in materials"
                :key="name"
                type="button"
                class="part"
                :class="light.material === name && 'key'"
                :aria-pressed="light.material === name"
                @click="set({ material: name })"
              >
                {{ t.look.materials[name] }}
              </button>
            </div>
            <div class="chips mt-3" role="group" :aria-label="t.look.materials[light.material]">
              <button
                v-for="one in variantsOf(light.material)"
                :key="one.id"
                type="button"
                class="opt"
                :class="wears(light, one.look) && 'key'"
                :aria-pressed="wears(light, one.look)"
                @click="set(one.look)"
              >
                {{ t.look.variants[one.id] }}
              </button>
            </div>
          </div>
          <div class="flex gap-5">
            <LookDial
              v-for="one in dials"
              :key="one.key"
              :material="light.material"
              :model-value="light[one.key]"
              endless
              :max="one.max"
              :step="one.step"
              :label="t.look[one.key]"
              :value="one.value"
              :icon="one.icon"
              :tone="one.tone"
              @update:model-value="set({ [one.key]: $event })"
            />
          </div>
        </div>
      </section>
      <section v-if="!own && kind === 'icon'" class="pane r-pane card">
        <h3>{{ d.subject }}</h3>
        <div class="seg w-fit" role="group" :aria-label="d.subject">
          <button
            v-for="(name, id) in d.subjects"
            :key="id"
            type="button"
            class="part"
            :class="icon.subject === id && 'key'"
            :aria-pressed="icon.subject === id"
            @click="icon.subject = id"
          >
            {{ name }}
          </button>
        </div>
        <h3 class="mt-5">{{ d.ground }}</h3>
        <div class="seg w-fit" role="group" :aria-label="d.ground">
          <button
            v-for="(name, id) in d.grounds"
            :key="id"
            type="button"
            class="part"
            :class="icon.ground === id && 'key'"
            :aria-pressed="icon.ground === id"
            @click="icon.ground = id"
          >
            {{ name }}
          </button>
        </div>
        <h3 class="mt-5">{{ d.shape }}</h3>
        <div class="seg w-fit" role="group" :aria-label="d.shape">
          <button
            v-for="(name, id) in d.shapes"
            :key="id"
            type="button"
            class="part"
            :class="icon.shape === id && 'key'"
            :aria-pressed="icon.shape === id"
            @click="icon.shape = id"
          >
            {{ name }}
          </button>
        </div>
        <p class="mt-3 text-sm text-muted">{{ d.shapeNote }}</p>
      </section>
      <section v-if="!own" class="pane r-pane card">
        <h3>{{ d.mood }}</h3>
        <div class="moods">
          <button
            v-for="mood in moods"
            :key="mood"
            type="button"
            class="mood"
            :class="(kind === 'icon' ? icon : banner).mood === mood && 'chosen'"
            :aria-pressed="(kind === 'icon' ? icon : banner).mood === mood"
            :aria-label="moodName(mood)"
            @click="(kind === 'icon' ? icon : banner).mood = mood"
          >
            <img :src="`/images/brand/assistant/${mood}.webp`" alt="" width="360" height="403" loading="lazy" />
          </button>
        </div>
      </section>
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
  .view,
  .bar,
  .wide {
    grid-column: 1 / -1;
  }
}
.view {
  display: grid;
  place-items: center;
  min-height: 18rem;
  padding: clamp(0.75rem, 2.5vw, 2rem);
}
.frame {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 0.75rem;
  box-shadow: 0 1.5rem 3rem -1.5rem color-mix(in oklab, var(--shade) 90%, transparent);
}
.frame canvas {
  display: block;
  width: 100%;
  height: 100%;
}
.checks {
  background: repeating-conic-gradient(#94a3b833 0 25%, #ffffff80 0 50%) 0 0 / 1.5rem 1.5rem;
}
.photo,
.safe,
.crop {
  position: absolute;
  pointer-events: none;
}
.photo {
  aspect-ratio: 1;
  border-radius: 50%;
  background: center / cover;
  border: 3px solid #fff;
}
.safe {
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  border-radius: 0.5rem;
  box-shadow: 0 0 0 100rem #0f172a99;
  outline: 2px dashed #fff;
}
.crop {
  inset: 0;
  border-radius: 50%;
  box-shadow: 0 0 0 100rem #0f172a99;
}
.packs {
  display: grid;
  gap: 1rem;
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem 1.25rem;
}
.part {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.95rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
  cursor: pointer;
}
h4 {
  margin-bottom: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-toned);
}
.owner {
  padding-left: 0.4rem;
}
.owner img {
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.4rem;
}
.dot {
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #0f172a40;
}
h3 {
  margin-bottom: 0.75rem;
  font-weight: 650;
  color: var(--ui-text-highlighted);
}
.card {
  padding: 1.25rem 1.5rem 1.5rem;
}
.scenes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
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
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.opt {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
  cursor: pointer;
}
.opt:not(.key) {
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
}
.opt small {
  font-size: 0.75rem;
  font-weight: 450;
}
.field {
  display: grid;
  gap: 0.35rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-toned);
}
.moods {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.4rem;
}
@media (max-width: 479px) {
  .moods {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.mood {
  padding: 0.5rem;
  border-radius: var(--r-in);
  cursor: pointer;
}
.mood img {
  width: 100%;
  height: auto;
  transition: scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1);
}
.mood:hover img {
  scale: 1.1;
}
:is(.part, .scene, .opt, .mood):focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
</style>
