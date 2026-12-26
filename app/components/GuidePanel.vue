<script setup lang="ts">
// The conversation with the assistant. It always answers: with the language model of the browser when there is one, otherwise with the public facts and the pages.
import type { Mood } from '~/utils/face'
import type { LocalSession } from '~/utils/local-model'

const emit = defineEmits<{ mood: [Mood], say: [string], hush: [], visit: [], hide: [] }>()
const { lang, t, to } = useSite()
const route = useRoute()
const d = computed(() => guideText[lang.value])
const state = ref<Awaited<ReturnType<typeof modelState>>>('unavailable'), share = ref(0), waiting = ref(false), busy = ref(false)
const words = ref('')
const talk = ref<{ question: string, text: string, links: { title: string, path: string }[], lost?: boolean }[]>([])
const end = useTemplateRef('end')
let session: LocalSession | undefined, stop: AbortController | undefined
const smart = computed(() => state.value === 'available')

// The session opens with the panel, so that the first answer comes sooner.
onMounted(async () => { state.value = await modelState(lang.value); if (smart.value) session = await openModel(lang.value).catch(() => undefined) })
onBeforeUnmount(() => { stop?.abort(); session?.destroy(); emit('hush'); emit('mood', 'idle') })

async function turnOn() {
  waiting.value = true; emit('mood', 'think')
  try { session = await openModel(lang.value, (value) => { share.value = value }); state.value = 'available'; emit('mood', 'wave') }
  catch { state.value = 'unavailable'; emit('mood', 'idle') }
  waiting.value = false
}
const show = () => nextTick(() => end.value?.scrollIntoView({ block: 'nearest' }))
async function send(text = words.value) {
  const question = text.trim(); if (!question || busy.value) return
  busy.value = true; words.value = ''; emit('hush'); emit('mood', 'think')
  const facts = factsFor(question), pages = await siteIndex().then((site) => passages(question, site.pages, lang.value, route.path)).catch(() => [])
  const links = [...facts.slice(0, 1).map((fact) => ({ title: d.value.more, path: to(fact.to) })), ...pages].filter((link, i, all) => all.findIndex((one) => one.path.split('#')[0] === link.path.split('#')[0]) === i).slice(0, facts.length ? 2 : 3)
  talk.value.push({ question, text: '', links: [], lost: !facts.length && !pages.length }); const mine = talk.value.at(-1)!; show()
  // What the site knows for sure, when no model can put it into words.
  const sure = facts[0]?.[lang.value] ?? (pages.length ? d.value.pages : d.value.none)
  const write = (value: string) => { if (!mine.text) emit('mood', 'talk'); emit('say', value.slice(mine.text.length)); mine.text = value; show() }
  stop = new AbortController()
  if (!smart.value) write(sure)
  else {
    const prompt = promptFor(question, facts, pages, lang.value)
    for (let attempt = 0; attempt < 2 && !stop.signal.aborted; attempt++) {
      // A session can be closed by the browser, or be full: the second try has a new one.
      try { session ??= await openModel(lang.value); mine.text = await askModel(session, prompt, stop.signal, write); break }
      catch (error) { if (stop.signal.aborted) break; console.warn('Local model:', error); session?.destroy(); session = undefined; mine.text = ''; emit('hush') }
    }
    if (!mine.text && !stop.signal.aborted) write(sure)
  }
  mine.links = links; busy.value = false; emit('mood', 'idle'); show()
}
</script>

<template>
  <div>
    <div v-if="talk.length" class="mb-4 space-y-4" aria-live="polite" :aria-busy="busy">
      <div v-for="(one, i) in talk" :key="i" class="space-y-2">
        <p class="mine">{{ one.question }}</p><p class="its">{{ one.text || d.thinking }}</p>
        <div v-if="one.text" class="flex flex-wrap items-center gap-1.5"><UButton v-for="link in one.links" :key="link.path" :to="link.path" :label="link.title" trailing-icon="i-lucide-arrow-right" size="xs" color="neutral" variant="outline" class="max-w-full" :ui="{ label: 'truncate' }" /><UButton v-if="one.lost" :to="to('hello/')" :label="d.write" icon="i-lucide-mail" size="xs" color="neutral" variant="outline" /></div>
      </div>
      <span ref="end" />
    </div>
    <template v-else>
      <p class="its">{{ d.hi }}</p>
      <ul class="my-4 flex flex-wrap gap-1.5"><li v-for="one in d.try" :key="one"><UButton :label="one" size="sm" color="neutral" variant="outline" @click="send(one)" /></li></ul>
    </template>
    <form class="flex items-center gap-2" @submit.prevent="send()">
      <UInput v-model="words" :aria-label="d.talk" :placeholder="d.example" maxlength="500" size="lg" class="min-w-0 flex-1" autofocus />
      <UButton v-if="busy && smart" type="button" icon="i-lucide-square" size="lg" color="neutral" :aria-label="d.stop" @click="stop?.abort()" /><UButton v-else type="submit" icon="i-lucide-arrow-up" size="lg" color="neutral" :aria-label="d.send" />
    </form>
    <div v-if="state === 'downloadable' || state === 'downloading'" class="offer mt-4">
      <p class="text-sm text-toned">{{ d.offer }}</p>
      <UButton v-if="!waiting" :label="d.turnOn" icon="i-lucide-sparkles" color="primary" class="mt-3" @click="turnOn" />
      <UProgress v-else :model-value="Math.round(share * 100)" class="mt-3" :aria-label="d.loading" />
    </div>
    <ul v-if="!talk.length" class="mt-4 grid gap-0.5">
      <li v-for="one in d.go" :key="one.to"><UButton :to="to(one.to)" :label="one.label" :icon="one.icon" color="neutral" variant="ghost" block class="justify-start" /></li>
      <li><UButton :label="t.watch" icon="i-lucide-mouse-pointer-2" color="neutral" variant="ghost" block class="justify-start" @click="emit('visit')" /></li>
    </ul>
    <p class="mt-4 border-t border-default pt-3 text-xs text-muted">{{ smart ? d.noteOn : d.note }} <button type="button" class="cursor-pointer underline underline-offset-2" @click="emit('hide')">{{ d.hide }}</button></p>
  </div>
</template>

<style scoped>
.mine, .its { width: fit-content; max-width: 88%; padding: 0.6rem 0.95rem; border-radius: 1.15rem; line-height: 1.45; color: var(--ui-text-highlighted); }
.mine { margin-left: auto; border-bottom-right-radius: 0.4rem; background: var(--person-soft); } .its { border-bottom-left-radius: 0.4rem; background: var(--agent-soft); }
.offer { padding: 0.9rem 1rem; border-radius: var(--r-in); background: var(--agent-soft); }
</style>
