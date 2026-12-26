<script setup lang="ts">
// The conversation with the guide. With a language model in the browser it answers from the pages of the site, otherwise it finds them.
import type { Mood } from '~/utils/guide-body'
import type { LocalSession, Passage } from '~/utils/local-model'

const emit = defineEmits<{ mood: [Mood], visit: [], hide: [] }>()
const { lang, t, to } = useSite()
const route = useRoute()
const d = computed(() => guideText[lang.value])
const state = ref<Awaited<ReturnType<typeof modelState>>>('unavailable'), share = ref(0), waiting = ref(false), busy = ref(false)
const words = ref(''), none = ref(false)
const talk = ref<{ question: string, text: string, failed?: boolean, pages: Passage[] }[]>([])
const end = useTemplateRef('end')
let session: LocalSession | undefined, stop: AbortController | undefined
const smart = computed(() => state.value === 'available')

onMounted(async () => { state.value = await modelState(lang.value) })
onBeforeUnmount(() => { stop?.abort(); session?.destroy(); emit('mood', 'idle') })
const pagesFor = async (question: string) => passages(question, (await siteIndex()).pages, lang.value, route.path)

async function turnOn() {
  waiting.value = true; emit('mood', 'think')
  try { session = await openModel(lang.value, (value) => { share.value = value }); state.value = 'available'; emit('mood', 'wave') }
  catch { state.value = 'unavailable'; emit('mood', 'idle') }
  waiting.value = false
}
async function send() {
  const question = words.value.trim(); if (!question || busy.value) return
  none.value = false; busy.value = true; emit('mood', 'think')
  const pages = await pagesFor(question).catch(() => [])
  if (!smart.value) { none.value = !pages.length; talk.value = pages.length ? [{ question, text: '', pages }] : []; busy.value = false; emit('mood', pages.length ? 'wave' : 'idle'); return }
  talk.value.push({ question, text: '', pages }); words.value = ''
  const mine = talk.value.at(-1)!; stop = new AbortController()
  const show = () => nextTick(() => end.value?.scrollIntoView({ block: 'nearest' })); show()
  try {
    session ??= await openModel(lang.value, () => {})
    mine.text = await askModel(session, question, pages, stop.signal, (text) => { if (!mine.text) emit('mood', 'talk'); mine.text = text; show() })
  }
  catch { if (!stop.signal.aborted) { mine.failed = true; session?.destroy(); session = undefined } }
  busy.value = false; emit('mood', 'idle'); show()
}
</script>

<template>
  <div>
    <div v-if="talk.length" class="mb-4 space-y-4" aria-live="polite" :aria-busy="busy">
      <div v-for="(one, i) in talk" :key="i" class="space-y-2">
        <template v-if="smart"><p class="mine">{{ one.question }}</p><p class="its">{{ one.failed ? d.failed : one.text || d.thinking }}</p></template>
        <div v-if="one.pages.length && (one.text || one.failed || !smart)" class="flex flex-wrap items-center gap-1.5"><span v-if="smart" class="text-xs text-muted">{{ d.from }}</span><UButton v-for="page in one.pages" :key="page.path" :to="page.path" :label="page.title" trailing-icon="i-lucide-arrow-right" size="xs" color="neutral" variant="outline" /></div>
      </div>
      <span ref="end" />
    </div>
    <form class="flex items-end gap-2" @submit.prevent="send">
      <UFormField :label="smart ? d.talk : d.ask" class="min-w-0 flex-1" :ui="{ label: 'display text-lg' }"><UInput v-model="words" :placeholder="smart ? d.example : d.placeholder" maxlength="500" size="lg" class="w-full" autofocus /></UFormField>
      <UButton v-if="busy && smart" type="button" icon="i-lucide-square" size="lg" color="neutral" :aria-label="d.stop" @click="stop?.abort()" /><UButton v-else type="submit" :icon="smart ? 'i-lucide-arrow-up' : 'i-lucide-search'" size="lg" color="neutral" :aria-label="smart ? d.send : d.search" />
    </form>
    <p v-if="none" class="mt-3 text-toned" role="status">{{ d.none }}</p>
    <div v-if="state === 'downloadable' || state === 'downloading'" class="offer mt-4">
      <p class="text-sm text-toned">{{ d.offer }}</p>
      <UButton v-if="!waiting" :label="d.turnOn" icon="i-lucide-sparkles" color="primary" class="mt-3" @click="turnOn" />
      <UProgress v-else :model-value="Math.round(share * 100)" class="mt-3" :aria-label="d.loading" />
    </div>
    <ul v-if="!talk.length" class="mt-4 grid gap-1.5">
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
