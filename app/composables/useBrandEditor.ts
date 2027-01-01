// What a person adds, moves and removes on the picture of the studio, with a way back.
import { startArrangement, type Choices, type Subject } from '~/brand/choices'
import { isThemed, themeOf } from '~/brand/dress'
import { inksOf } from '~/brand/flat/art'
import {
  canCrop,
  coverWith,
  createHistory,
  isExtra,
  stepLayer,
  type Extra,
  type Figure,
  type Frame,
  type Layer,
} from '~/brand/layers'
import { readPhoto } from '~/brand/pictures'

type New = Extra extends infer One ? (One extends Extra ? Omit<One, 'id'> : never) : never
/** It only grows: an undo never meets the same name twice. */
let count = 0
const PLACE = { x: 0.5, y: 0.5, turn: 0, opacity: 1 }

function createUndo(choices: Choices) {
  const counts = ref({ past: 0, future: 0 })
  const now = () => JSON.stringify(choices)
  const history = createHistory((state) => Object.assign(choices, JSON.parse(state)))
  const tell = () => {
    counts.value = history.counts()
  }
  watch(now, (after, before) => {
    history.note(before, after, Date.now())
    tell()
  })
  return {
    counts,
    /** What the page set up by itself is not a change to undo. */
    async begin() {
      await nextTick()
      history.clear()
      tell()
    },
    undo() {
      history.undo(now())
      tell()
    },
    redo() {
      history.redo(now())
      tell()
    },
  }
}

/** The colours that a new text and a new shape start with: seen on the background of the moment. */
function colorsOf(choices: Choices, { who }: Subject) {
  const dress = choices.dress[who]
  if (isThemed(dress)) {
    const { ink, accent } = themeOf(dress)
    return { ink, accent }
  }
  if (who === 'maidaf') {
    const { ink, fresh } = inksOf(choices.flat.tint)
    return { ink, accent: fresh }
  }
  return { ink: isNight(choices.light.hour) ? '#ffffff' : '#020618', accent: '#ff6900' }
}

export function useBrandEditor(choices: Choices, subject: Readonly<Ref<Subject>>) {
  const frames = shallowRef<Frame[]>([])
  const chosen = ref('')
  const layers = computed({
    get: () => choices.layers[subject.value.who][subject.value.what],
    set: (next: Layer[]) => {
      choices.layers[subject.value.who][subject.value.what] = next
    },
  })
  const layer = computed(() => layers.value.find(({ id }) => id === chosen.value))
  const cropping = ref(false)
  /** A scene in 3D has no edges. */
  const crops = computed(() => {
    const { who, what } = subject.value
    const flat = who === 'maidaf' || what === 'icon' || what === 'sign'
    return Boolean(layer.value && canCrop(layer.value, flat))
  })
  watch([chosen, crops], () => {
    cropping.value = false
  })
  watch(subject, () => {
    chosen.value = ''
    frames.value = []
  })

  function change(part: Partial<Layer>) {
    if (layer.value) Object.assign(layer.value, part)
  }
  function add(one: New) {
    const id = `${one.kind}-${++count}`
    layers.value = [...layers.value, { ...one, id } as Extra]
    chosen.value = id
  }
  async function addPhoto(file: Blob) {
    add({ kind: 'photo', ...PLACE, size: 0.6, round: 0.12, effect: 'none', ...(await readPhoto(file)) })
  }
  /** The drawing and the words are only hidden: they can come back. */
  function remove() {
    if (!layer.value) return
    if (isExtra(layer.value)) layers.value = layers.value.filter(({ id }) => id !== chosen.value)
    else layer.value.hidden = true
    chosen.value = ''
  }
  return {
    ...createUndo(choices),
    frames,
    chosen,
    layers,
    layer,
    crops,
    cropping: readonly(cropping),
    toggleCrop() {
      cropping.value = !cropping.value
    },
    change,
    addPhoto,
    remove,
    addText: (text: string) =>
      add({ kind: 'text', text, color: colorsOf(choices, subject.value).ink, ...PLACE, y: 0.86, size: 0.12 }),
    addSign: (src: string, ratio: number) => add({ kind: 'sign', src, ratio, ...PLACE, size: 0.35 }),
    addShape: (figure: Figure) =>
      add({ kind: 'shape', figure, color: colorsOf(choices, subject.value).accent, ...PLACE, size: 0.35 }),
    copy() {
      if (layer.value && isExtra(layer.value)) add({ ...layer.value, x: layer.value.x + 0.04, y: layer.value.y + 0.04 })
    },
    step(by: 1 | -1) {
      layers.value = stepLayer(layers.value, chosen.value, by)
    },
    cover(on: boolean) {
      layers.value = coverWith(layers.value, chosen.value, on)
    },
    /** Extras go to the middle; the drawing and the words go back where the studio puts them. */
    home() {
      const middle = layer.value && isExtra(layer.value) ? 0.5 : 0
      change({ x: middle, y: middle, turn: 0, trim: undefined, ...(!middle && { size: 1, opacity: 1 }) })
    },
    restart() {
      layers.value = startArrangement()[subject.value.what]
      choices.dress[subject.value.who].theme = 'own'
      chosen.value = ''
    },
  }
}
export type BrandEditor = ReturnType<typeof useBrandEditor>
