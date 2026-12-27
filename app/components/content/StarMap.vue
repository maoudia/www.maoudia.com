<script setup lang="ts">
// What Moncef AOUDIA follows on GitHub: sixteen themes, their subjects, and one card per project. A search goes through everything.
const { lang } = useSite()
const d = computed(() => starsText[lang.value])
const data = shallowRef<Stars>(); const failed = ref(false)
const fresh = (): StarFilter => ({ words: '', theme: undefined, subject: undefined, language: undefined, year: undefined, least: 0, alive: false, order: 'top' })
const filter = reactive(fresh()); const shown = ref(24); const picked = ref(-1)
onMounted(async () => { try { const answer = await fetch('/stars.json'); if (!answer.ok) throw new Error(String(answer.status)); data.value = await answer.json() as Stars } catch { failed.value = true } })

const ids = Object.keys(starThemes) as ThemeId[]
const shelves = computed(() => data.value ? shelvesOf(data.value) : [])
/** One colour per theme, all around the wheel, so that it turns with the hue of the site. */
const tone = (theme: ThemeId) => { const hue = `calc(${Math.round(ids.indexOf(theme) * 360 / ids.length * 5) % 360} + var(--hue, 0))`; return { '--top': `oklch(0.77 0.14 ${hue})`, '--low': `oklch(0.52 0.19 ${hue})` } }
const badge = (name: string, theme: ThemeId) => ({ name: { en: name, fr: name }, icon: logoOf(name) ? undefined : starThemes[theme].icon })
const count = (value: number) => new Intl.NumberFormat(d.value.locale, { notation: 'compact' }).format(value)
const when = (month: number) => new Date(Math.floor(month / 100), month % 100 - 1).toLocaleDateString(d.value.locale, { month: 'short', year: 'numeric' })

const found = computed(() => data.value ? findStars(data.value, filter) : [])
/** One of the small filters is on. */
const narrow = computed(() => filter.language !== undefined || filter.year !== undefined || Boolean(filter.least) || Boolean(filter.alive))
const widen = () => { Object.assign(filter, { language: undefined, year: undefined, least: 0, alive: false }) }
const asked = computed(() => Boolean(filter.words?.trim() || filter.theme || filter.order === 'gems' || narrow.value))
/** A project as its card shows it. */
const cards = computed(() => (picked.value < 0 ? [] : [picked.value]).concat(found.value.slice(0, shown.value).filter((i) => i !== picked.value)).map((i) => {
  const [name, about, language, stars, month, subject, archived] = data.value!.list[i]!; const [owner, title] = name.split('/') as [string, string]; const shelf = shelves.value[subject]!
  return { i, name, owner, title, about, stars, month, archived, shelf, language: data.value!.languages[language] }
}))
/** The themes with their weight and the projects everybody knows. */
const themes = computed(() => {
  const own = new Map<ThemeId, Star[]>(ids.map((id) => [id, []])); for (const star of data.value?.list ?? []) own.get(shelves.value[star[5]]!.theme)!.push(star)
  return ids.map((id) => { const list = own.get(id)!.sort((a, b) => b[3] - a[3]); return { id, name: starThemes[id][lang.value], sum: list.length, known: list.slice(0, 3).map((one) => ({ name: one[0].split('/')[1]!, stars: one[3] })) } })
})
/** The subjects of the open theme, with what the other filters leave in each. */
const subjects = computed(() => {
  if (!filter.theme || !data.value) return []
  const sums = new Map<string, number>(); for (const i of findStars(data.value, { ...filter, subject: undefined })) { const { id } = shelves.value[data.value.list[i]![5]]!; sums.set(id, (sums.get(id) ?? 0) + 1) }
  return starSubjects.filter((one) => one.theme === filter.theme).map((one) => ({ id: one.id, name: one[lang.value], sum: sums.get(one.id) ?? 0 }))
})
const languages = computed(() => { const { list, languages: names } = data.value!; const sums = names.map(() => 0); for (const one of list) sums[one[2]]!++; return names.map((name, i) => ({ name, i, sum: sums[i]! })).filter((one) => one.name && one.sum > 7).sort((a, b) => b.sum - a.sum) })
const years = computed(() => { const sums = new Map<number, number>(); for (const one of data.value?.list ?? []) { const at = Math.floor(one[4] / 100); sums.set(at, (sums.get(at) ?? 0) + 1) } const most = Math.max(...sums.values()); return [...sums].sort((a, b) => a[0] - b[0]).map(([at, sum]) => ({ at, sum, high: sum / most })) })

const top = useTemplateRef('top')
const back = () => nextTick(() => { if (top.value && top.value.getBoundingClientRect().top < 0) top.value.scrollIntoView() })
function open(theme?: ThemeId) { filter.theme = theme; filter.subject = undefined; back() }
function clear() { Object.assign(filter, fresh()); picked.value = -1 }
function lucky() { const all = found.value; if (all.length) picked.value = all[Math.floor(Math.random() * all.length)]! }
watch(filter, () => { shown.value = 24; picked.value = -1 })
</script>

<template>
  <div ref="top" class="not-prose stars">
    <p v-if="failed" class="pane r-pane p-6">{{ d.failed }} <ULink to="https://github.com/aoudiamoncef?tab=stars" target="_blank" class="text-primary underline underline-offset-4">{{ d.onGitHub }}</ULink></p>
    <template v-else>
      <div class="pane r-pane tools">
        <UInput v-model="filter.words" type="search" icon="i-lucide-search" size="xl" :placeholder="d.hint" :aria-label="d.search" class="min-w-0 flex-1 basis-64" />
        <div class="seg" role="group" :aria-label="d.order"><button v-for="(name, id) in d.orders" :key="id" type="button" class="part" :class="filter.order === id && 'key'" :aria-pressed="filter.order === id" @click="filter.order = id">{{ name }}</button></div>
        <button type="button" class="round" :aria-label="d.lucky" :data-hint="d.lucky" @click="lucky"><UIcon name="i-lucide-dices" /></button>
        <div v-if="data" class="picks" role="group" :aria-label="d.filters">
          <label class="pick" :class="filter.least ? 'on' : ''"><UIcon name="i-lucide-star" /><select v-model="filter.least" :aria-label="d.size"><option :value="0">{{ d.anySize }}</option><option v-for="step in STAR_STEPS" :key="step" :value="step">{{ d.atLeast(step.toLocaleString(d.locale)) }}</option></select><UIcon name="i-lucide-chevron-down" /></label>
          <label class="pick" :class="filter.language !== undefined && 'on'"><UIcon name="i-lucide-code-xml" /><select v-model="filter.language" :aria-label="d.language"><option :value="undefined">{{ d.anyLanguage }}</option><option v-for="one in languages" :key="one.i" :value="one.i">{{ one.name }} ({{ one.sum }})</option></select><UIcon name="i-lucide-chevron-down" /></label>
          <label class="pick" :class="filter.year !== undefined && 'on'"><UIcon name="i-lucide-calendar" /><select v-model="filter.year" :aria-label="d.year"><option :value="undefined">{{ d.anyYear }}</option><option v-for="one in years.toReversed()" :key="one.at" :value="one.at">{{ one.at }} ({{ one.sum }})</option></select><UIcon name="i-lucide-chevron-down" /></label>
          <button type="button" class="pick" :class="filter.alive && 'on'" :aria-pressed="filter.alive" @click="filter.alive = !filter.alive"><UIcon :name="filter.alive ? 'i-lucide-check' : 'i-lucide-archive-x'" />{{ d.alive }}</button>
          <button v-if="narrow" type="button" class="wipe" @click="widen"><UIcon name="i-lucide-x" />{{ d.clear }}</button>
        </div>
      </div>
      <p v-if="!data" class="grid h-96 place-items-center text-toned">{{ d.loading }}</p>
      <template v-else>
        <ul v-if="!asked && picked < 0" class="themes" :aria-label="d.themes">
          <li v-for="one in themes" :key="one.id"><button type="button" class="pane r-pane theme" @click="open(one.id)">
            <span class="head"><AppIcon :blip="{ name: { en: '', fr: '' }, icon: starThemes[one.id].icon }" class="big" :style="tone(one.id)" /><small aria-hidden="true">{{ one.sum.toLocaleString(d.locale) }}</small></span>
            <span class="sr-only">{{ one.name }}, {{ d.found(one.sum) }}</span><b class="display" aria-hidden="true">{{ one.name }}</b>
            <span class="known" aria-hidden="true"><span v-for="project in one.known" :key="project.name"><i>{{ project.name }}</i><em><UIcon name="i-lucide-star" />{{ count(project.stars) }}</em></span></span>
          </button></li>
        </ul>
        <template v-else>
          <div class="where">
            <button type="button" class="back" @click="clear"><UIcon name="i-lucide-arrow-left" />{{ d.all }}</button>
            <h2 v-if="filter.theme" class="display"><AppIcon :blip="{ name: { en: '', fr: '' }, icon: starThemes[filter.theme].icon }" class="mid" :style="tone(filter.theme)" />{{ starThemes[filter.theme][lang] }}</h2>
            <p aria-live="polite"><b>{{ d.found(found.length) }}</b><span v-if="filter.order === 'gems'"> {{ d.gemsNote }}</span></p>
          </div>
          <div v-if="subjects.length" class="seg subjects" role="group" :aria-label="d.subjects">
            <button type="button" class="part" :class="!filter.subject && 'key'" :aria-pressed="!filter.subject" @click="filter.subject = undefined">{{ d.everything }}</button>
            <button v-for="one in subjects" :key="one.id" type="button" class="part" :class="filter.subject === one.id && 'key'" :aria-pressed="filter.subject === one.id" :disabled="!one.sum" @click="filter.subject = one.id">{{ one.name }}<small>{{ one.sum }}</small></button>
          </div>
          <p v-if="!cards.length" class="py-16 text-center text-toned">{{ d.none }}</p>
          <ul class="projects">
            <li v-for="one in cards" :key="one.i"><a :href="`https://github.com/${one.name}`" target="_blank" rel="noopener" class="pane r-pane project" :class="one.i === picked && 'drawn'">
              <span class="head"><AppIcon :blip="badge(one.title, one.shelf.theme)" class="mid" :style="logoOf(one.title) ? undefined : tone(one.shelf.theme)" /><span class="title"><small>{{ one.owner }}</small><b class="display">{{ one.title }}</b></span><span class="count" :data-hint="d.stars(count(one.stars))"><UIcon name="i-lucide-star" />{{ count(one.stars) }}</span></span>
              <span v-if="one.i === picked" class="note"><UIcon name="i-lucide-dices" />{{ d.drawn }}</span>
              <span class="about">{{ one.about }}</span>
              <span class="foot"><span v-if="one.language"><i :style="{ background: languageColors[one.language] ?? 'var(--ui-text-muted)' }" />{{ one.language }}</span><span>{{ one.shelf[lang] }}</span><span v-if="one.archived">{{ d.archived }}</span><time :data-hint="`${d.followed} ${when(one.month)}`">{{ when(one.month) }}</time></span>
            </a></li>
          </ul>
          <div v-if="found.length > shown" class="mt-8 text-center"><UButton :label="d.more" color="neutral" variant="outline" size="lg" @click="shown += 48" /></div>
        </template>

        <div v-if="!asked && picked < 0" class="pane r-pane when">
          <p class="text-sm font-semibold text-highlighted">{{ d.years }}</p>
          <div class="years" role="group" :aria-label="d.years">
            <button v-for="one in years" :key="one.at" type="button" class="year" :aria-label="`${one.at}, ${d.found(one.sum)}`" @click="filter.year = one.at; back()"><span class="rail"><i :style="{ height: `${Math.max(8, one.high * 100)}%` }" /></span><b>{{ one.at }}</b></button>
          </div>
        </div>
        <p class="mt-5 text-sm text-toned">{{ d.updated }} {{ new Date(data.date).toLocaleDateString(d.locale, { dateStyle: 'long' }) }}. <ULink :to="data.from" target="_blank" class="text-primary underline underline-offset-4">{{ d.onGitHub }}</ULink></p>
      </template>
    </template>
  </div>
</template>

<style scoped>
.stars { scroll-margin-top: 7rem; } .stars :deep(.app) { --x: 0; --y: 0; } .big { --size: 3.25rem; } .mid { --size: 2.75rem; } .big :deep(.glyph) { font-size: 1.6rem; } .mid :deep(.glyph) { font-size: 1.35rem; }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; padding: 0.85rem; }
.part { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.9rem; border-radius: 99px; font-size: 0.875rem; font-weight: 600; color: var(--ui-text-toned); cursor: pointer; } .part:not(.key):hover { color: var(--ui-text-highlighted); background: color-mix(in oklab, var(--ui-text-highlighted) 8%, transparent); } .part small { font-size: 0.75rem; font-weight: 500; opacity: 0.8; } .part:disabled { opacity: 0.45; pointer-events: none; }
.picks { display: flex; flex-wrap: wrap; gap: 0.5rem; width: 100%; }
.pick { position: relative; display: flex; align-items: center; gap: 0.5rem; min-height: 2.5rem; padding-inline: 1rem; border-radius: 99px; font-size: 0.875rem; font-weight: 600; color: var(--ui-text-highlighted); background: var(--chip); box-shadow: var(--chip-shadow); cursor: pointer; } .pick.on { outline: 2px solid var(--person); outline-offset: -1px; } .pick .iconify { flex: none; pointer-events: none; } .pick .iconify:first-child { color: var(--person); }
.pick select { appearance: none; min-width: 0; margin-inline: -2.5rem -2rem; padding: 0.6rem 2rem 0.6rem 2.5rem; border-radius: 99px; font: inherit; text-overflow: ellipsis; background: none; cursor: pointer; } .pick select:focus-visible { outline: none; } .pick:has(select:focus-visible) { outline: 3px solid var(--ui-primary); outline-offset: 2px; } .pick option { color: #0f172a; background: #fff; }
.wipe { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.4rem 0.8rem; border-radius: 99px; font-size: 0.875rem; font-weight: 600; color: var(--ui-text-toned); cursor: pointer; }
.round { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 50%; font-size: 1.15rem; color: var(--ui-text-highlighted); background: var(--chip); box-shadow: var(--chip-shadow); cursor: pointer; transition: rotate 0.3s; } .round:hover { rotate: 12deg; }
/* Many panes on one page: the blur behind each would make the scroll heavy. */
.theme, .project { --bg: color-mix(in oklab, var(--tint) 82%, transparent); backdrop-filter: none; color: var(--ui-text); transition: translate 0.3s cubic-bezier(0.2, 1.2, 0.4, 1); } .theme:hover, .project:hover { translate: 0 -4px; }
.themes { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: 1rem; margin-top: 1.5rem; } .themes li, .projects li { display: grid; min-width: 0; }
.theme { display: flex; flex-direction: column; gap: 0.9rem; min-width: 0; padding: 1.25rem; text-align: left; cursor: pointer; } .theme > b { font-size: 1.3rem; line-height: 1.15; }
.head { display: flex; align-items: center; gap: 0.8rem; min-width: 0; } .theme .head { justify-content: space-between; align-items: flex-start; } .theme .head small { font-size: 0.875rem; font-weight: 600; color: var(--ui-text-toned); }
.known { display: grid; gap: 0.35rem; margin-top: auto; padding-top: 0.8rem; border-top: 1px solid var(--ui-border); font-size: 0.875rem; color: var(--ui-text-toned); } .known > span { display: flex; justify-content: space-between; gap: 0.75rem; min-width: 0; } .known i { overflow: hidden; font-style: normal; text-overflow: ellipsis; white-space: nowrap; }
em, .count { display: inline-flex; flex: none; align-items: center; gap: 0.25rem; font-style: normal; } em .iconify, .count .iconify { width: 0.85em; height: 0.85em; color: var(--person); }
.where { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1.25rem; margin-top: 1.75rem; } .where h2 { display: flex; align-items: center; gap: 0.75rem; font-size: clamp(1.5rem, 4vw, 2.1rem); } .where p { margin-left: auto; font-size: 0.9375rem; color: var(--ui-text-toned); } .where p b { color: var(--ui-text-highlighted); }
.back { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem 0.5rem 0.8rem; border-radius: 99px; font-size: 0.875rem; font-weight: 600; color: var(--ui-text-highlighted); background: var(--chip); box-shadow: var(--chip-shadow); cursor: pointer; }
.subjects { flex-wrap: wrap; width: fit-content; margin-top: 1.25rem; border-radius: 1.4rem; }
.projects { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr)); gap: 1rem; margin-top: 1.5rem; }
.project { display: flex; flex-direction: column; gap: 0.85rem; min-width: 0; padding: 1.2rem; } .title { flex: 1; min-width: 0; } .title small { display: block; overflow: hidden; font-size: 0.8125rem; line-height: 1.3; color: var(--ui-text-toned); text-overflow: ellipsis; white-space: nowrap; } .title b { display: block; overflow: hidden; font-size: 1.125rem; line-height: 1.25; text-overflow: ellipsis; white-space: nowrap; }
.count { align-self: flex-start; font-size: 0.875rem; font-weight: 650; color: var(--ui-text-highlighted); }
.about { display: -webkit-box; overflow: hidden; font-size: 0.9375rem; line-height: 1.5; color: var(--ui-text); -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.foot { display: flex; flex-wrap: wrap; gap: 0.2rem 0.9rem; margin-top: auto; font-size: 0.8125rem; color: var(--ui-text-toned); } .foot span { display: inline-flex; align-items: center; gap: 0.35rem; } .foot i { width: 0.6rem; height: 0.6rem; border-radius: 50%; box-shadow: inset 0 0 0 1px #0000001f; } .foot time { margin-left: auto; }
.drawn { outline: 2.5px solid var(--person); outline-offset: 3px; } .note { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.8125rem; font-weight: 640; color: var(--ui-text-highlighted); }
.when { margin-top: 2.5rem; padding: 1.1rem 1.25rem; } .years { display: flex; gap: clamp(0.25rem, 1vw, 0.75rem); margin-top: 0.75rem; } .year { flex: 1; min-width: 0; border-radius: 0.6rem; font-size: 0.75rem; color: var(--ui-text-toned); cursor: pointer; } .rail { display: flex; align-items: flex-end; height: 4.5rem; } .rail i { width: 100%; border-radius: 0.5rem; background: color-mix(in oklab, var(--agent) 45%, transparent); transition: background 0.2s; } .year:hover i { background: var(--agent); } .year b { display: block; padding-top: 0.35rem; font-weight: 600; }
:is(.part, .round, .theme, .project, .back, .year, .pick, .wipe):focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .theme, .project, .round { transition: none; } }
@media (max-width: 639px) { .themes { grid-template-columns: 1fr 1fr; gap: 0.7rem; } .theme { gap: 0.6rem; padding: 0.95rem; } .theme > b { font-size: 1.05rem; overflow-wrap: anywhere; } .known { display: none; } .year b { font-size: 0.625rem; } .where p { margin-left: 0; } .tools .seg { flex: 1; } .tools .part { flex: 1; justify-content: center; padding-inline: 0.5rem; } .picks { display: grid; grid-template-columns: 1fr 1fr; } .pick { min-width: 0; font-size: 0.8125rem; padding-inline: 0.8rem; } .wipe { justify-content: center; grid-column: 1 / -1; } }
</style>
