<script setup lang="ts">
// What Moncef AOUDIA follows on GitHub: sixteen themes, their subjects, and one card per project. A search goes through everything.
const { lang } = useSite()
const texts = computed(() => starsText[lang.value])
const data = shallowRef<Stars>()
const failed = ref(false)
const fresh = (): StarFilter => ({
  words: '',
  theme: undefined,
  subject: undefined,
  language: undefined,
  year: undefined,
  least: 0,
  alive: false,
  order: 'top',
})
const filter = reactive(fresh())
const shown = ref(24)
const picked = ref(-1)
onMounted(async () => {
  try {
    const answer = await fetch('/stars.json')
    if (!answer.ok) throw new Error(String(answer.status))
    data.value = (await answer.json()) as Stars
    // A shared address opens on what it asks for.
    if (location.search) Object.assign(filter, filterFromQuery(location.search, data.value.languages))
  } catch {
    failed.value = true
  }
})

const shelves = computed(() => (data.value ? shelvesOf(data.value) : []))
const found = computed(() => (data.value ? findStars(data.value, filter) : []))
/** One of the small filters is on. */
const narrow = computed(
  () => filter.language !== undefined || filter.year !== undefined || Boolean(filter.least) || Boolean(filter.alive),
)
const asked = computed(() => Boolean(filter.words?.trim() || filter.theme || filter.order === 'gems' || narrow.value))
/** Nothing is asked yet: the page shows every theme. */
const closed = computed(() => !asked.value && picked.value < 0)
function cardOf(i: number): StarCard {
  const [name, about, language, stars, month, subject, archived] = data.value!.list[i]!
  const [owner, title] = name.split('/') as [string, string]
  const shelf = shelves.value[subject]!
  return { i, name, owner, title, about, stars, month, archived, shelf, language: data.value!.languages[language] }
}
/** The one chance took comes first. */
const cards = computed(() => {
  const list = found.value.slice(0, shown.value).filter((i) => i !== picked.value)
  return (picked.value < 0 ? list : [picked.value, ...list]).map(cardOf)
})
const themes = computed(() => (data.value ? countThemes(data.value) : []))
const languages = computed(() => (data.value ? countLanguages(data.value) : []))
const years = computed(() => (data.value ? countYears(data.value) : []))
/** The subjects of the open theme, with what the other filters leave in each. */
const subjects = computed(() => {
  if (!filter.theme || !data.value) return []
  const sums = countSubjects(data.value, findStars(data.value, { ...filter, subject: undefined }))
  return starSubjects
    .filter((one) => one.theme === filter.theme)
    .map((one) => ({ id: one.id, name: one[lang.value], sum: sums.get(one.id) ?? 0 }))
})

const top = useTemplateRef('top')
const back = () =>
  nextTick(() => {
    if (top.value && top.value.getBoundingClientRect().top < 0) top.value.scrollIntoView()
  })
function open(theme?: ThemeId) {
  filter.theme = theme
  filter.subject = undefined
  back()
}
function openYear(year: number) {
  filter.year = year
  back()
}
function clear() {
  Object.assign(filter, fresh())
  picked.value = -1
}
function lucky() {
  const all = found.value
  if (all.length) picked.value = all[Math.floor(Math.random() * all.length)]!
}
watch(filter, () => {
  shown.value = 24
  picked.value = -1
  if (!data.value) return
  // The address follows the choices, without a new step in the history.
  const query = filterToQuery(filter, data.value.languages)
  history.replaceState(history.state, '', `${location.pathname}${query}${location.hash}`)
})
const copied = ref(false)
async function share() {
  await navigator.clipboard.writeText(location.href)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div ref="top" class="not-prose stars">
    <p v-if="failed" class="pane r-pane p-6">
      {{ texts.failed }}
      <ULink
        to="https://github.com/aoudiamoncef?tab=stars"
        target="_blank"
        class="text-primary underline underline-offset-4"
        >{{ texts.onGitHub }}</ULink
      >
    </p>
    <template v-else>
      <StarsFilters :filter="filter" :languages="languages" :years="years" :narrow="narrow" @lucky="lucky" />
      <p v-if="!data" class="grid h-96 place-items-center text-toned">{{ texts.loading }}</p>
      <template v-else>
        <StarsThemes v-if="closed" :themes="themes" @open="open" />
        <template v-else>
          <div class="where">
            <button type="button" class="back" @click="clear">
              <UIcon name="i-lucide-arrow-left" />{{ texts.all }}
            </button>
            <h2 v-if="filter.theme" class="display">
              <AppIcon
                :blip="{ name: { en: '', fr: '' }, icon: starThemes[filter.theme].icon }"
                class="mid"
                :style="themeTone(filter.theme)"
              />{{ starThemes[filter.theme][lang] }}
            </h2>
            <p aria-live="polite">
              <b>{{ texts.found(found.length) }}</b><span v-if="filter.order === 'gems'"> {{ texts.gemsNote }}</span>
            </p>
            <button type="button" class="back" @click="share">
              <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-link'" />{{ copied ? texts.shared : texts.share }}
            </button>
          </div>
          <div v-if="subjects.length" class="seg subjects" role="group" :aria-label="texts.subjects">
            <button
              type="button"
              class="part"
              :class="!filter.subject && 'key'"
              :aria-pressed="!filter.subject"
              @click="filter.subject = undefined"
            >
              {{ texts.everything }}
            </button>
            <button
              v-for="one in subjects"
              :key="one.id"
              type="button"
              class="part"
              :class="filter.subject === one.id && 'key'"
              :aria-pressed="filter.subject === one.id"
              :disabled="!one.sum"
              @click="filter.subject = one.id"
            >
              {{ one.name }}<small>{{ one.sum }}</small>
            </button>
          </div>
          <p v-if="!cards.length" class="py-16 text-center text-toned">{{ texts.none }}</p>
          <ul class="projects">
            <li v-for="one in cards" :key="one.i">
              <StarsCard :one="one" :drawn="one.i === picked" />
            </li>
          </ul>
          <div v-if="found.length > shown" class="mt-8 text-center">
            <UButton :label="texts.more" color="neutral" variant="outline" size="lg" @click="shown += 48" />
          </div>
        </template>

        <StarsYears v-if="closed" :years="years" @open="openYear" />
        <p class="mt-5 text-sm text-toned">
          {{ texts.updated }} {{ new Date(data.date).toLocaleDateString(texts.locale, { dateStyle: 'long' }) }}.
          <ULink :to="data.from" target="_blank" class="text-primary underline underline-offset-4">{{
            texts.onGitHub
          }}</ULink>
        </p>
      </template>
    </template>
  </div>
</template>

<style scoped>
.stars {
  scroll-margin-top: 7rem;
}
.stars :deep(.app) {
  --x: 0;
  --y: 0;
}
.mid {
  --size: 2.75rem;
}
.mid :deep(.glyph) {
  font-size: 1.35rem;
}
.part {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.9rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.part:not(.key):hover {
  color: var(--ui-text-highlighted);
  background: color-mix(in oklab, var(--ui-text-highlighted) 8%, transparent);
}
.part small {
  font-size: 0.75rem;
  font-weight: 500;
  opacity: 0.8;
}
.part:disabled {
  opacity: 0.45;
  pointer-events: none;
}
.projects li {
  display: grid;
  min-width: 0;
}
.where {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  margin-top: 1.75rem;
}
.where h2 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: clamp(1.5rem, 4vw, 2.1rem);
}
.where p {
  margin-left: auto;
  font-size: 0.9375rem;
  color: var(--ui-text-toned);
}
.where p b {
  color: var(--ui-text-highlighted);
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 1rem 0.5rem 0.8rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-highlighted);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
  cursor: pointer;
}
.subjects {
  flex-wrap: wrap;
  width: fit-content;
  margin-top: 1.25rem;
  border-radius: 1.4rem;
}
.projects {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}
:is(.part, .back):focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
@media (max-width: 639px) {
  .where p {
    margin-left: 0;
  }
}
</style>
