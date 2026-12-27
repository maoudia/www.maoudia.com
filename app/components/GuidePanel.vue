<script setup lang="ts">
// The conversation with the assistant. It always answers: with the model that the visitor chose, otherwise with the public facts and the pages.
import type { Mood } from '~/scenes/face'
import type { LocalSession } from '~/assistant/local-model'
import { BRAIN_KEY, cleanBase, modelsOf, ownSession, servers } from '~/assistant/own-model'

const emit = defineEmits<{ mood: [Mood]; say: [string]; hush: []; visit: []; hide: []; sleep: [] }>()
const { lang, t, to } = useSite()
const route = useRoute()
const d = computed(() => guideText[lang.value])
const state = ref<Awaited<ReturnType<typeof modelState>>>('unavailable')
const share = ref(0)
const waiting = ref(false)
const busy = ref(false)
const words = ref('')
const talk = ref<
  { question: string; text: string; links: { title: string; path: string }[]; lost?: boolean; before?: Look }[]
>([])
const end = useTemplateRef('end')
let session: LocalSession | undefined
let stop: AbortController | undefined

// Other questions and other places each time the panel opens.
const some = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5).slice(0, 3)
const tries = ref(some(d.value.try))
const places = ref(some(d.value.go))
function shuffle() {
  tries.value = some(d.value.try.filter((one) => !tries.value.includes(one)))
  places.value = some(d.value.go.filter((one) => !places.value.some((old) => old.to === one.to)))
}
const VIEWS = { talk: 'i-lucide-message-circle', agent: 'i-lucide-bot', brain: 'i-lucide-brain' } as const
const view = ref<keyof typeof VIEWS>('talk')

// Which model speaks. The key of a remote provider is never written on the disk.
type Kind = 'facts' | 'browser' | 'own'
const kind = ref<Kind>('browser')
const base = ref<string>(servers[0].base)
const model = ref('')
const models = ref<string[]>([])
const key = useState('brain-key', () => '')
const joining = ref(false)
const failed = ref<'' | 'fail' | 'locked'>('')
const remote = computed(() => !/localhost|127\.0\.0\.1/.test(base.value))
const help = computed(() => {
  const found = servers.find((one) => one.base === base.value)
  return d.value.brain.help[found?.help ?? 'other']
})
/** The server is off, or it no longer has this model: said in the panel, and the site answers with its facts. */
const lost = ref('')
async function check() {
  lost.value = ''
  try {
    models.value = await modelsOf(base.value, key.value)
    if (!models.value.includes(model.value)) lost.value = d.value.brain.lost.gone(model.value)
  } catch (error) {
    lost.value = /Status 40[13]/.test(String(error)) ? d.value.brain.locked : d.value.brain.lost.off()
  }
}
const smart = computed(() =>
  kind.value === 'own' ? Boolean(model.value) && !lost.value : kind.value === 'browser' && state.value === 'available',
)
const note = computed(() =>
  kind.value === 'own' && lost.value
    ? lost.value
    : !smart.value
      ? d.value.note
      : kind.value === 'own'
        ? d.value.noteAny(model.value)
        : d.value.noteOn,
)
/** What was said, for a model on a server: a new session goes on with it. */
const past: { role: 'user' | 'assistant'; content: string }[] = []
const start = () =>
  kind.value === 'own'
    ? Promise.resolve(ownSession({ base: base.value, model: model.value }, key.value, talkFor(lang.value), past))
    : openModel(lang.value)
function save() {
  try {
    localStorage.setItem(BRAIN_KEY, JSON.stringify({ kind: kind.value, base: base.value, model: model.value }))
  } catch {
    /* Storage can be off. */
  }
}
function pick(next: Kind) {
  session?.destroy()
  session = undefined
  lost.value = ''
  kind.value = next
  if (next !== 'own') save()
}
async function join() {
  joining.value = true
  failed.value = ''
  emit('mood', 'think')
  try {
    base.value = cleanBase(base.value)
    models.value = await modelsOf(base.value, key.value)
    if (!models.value.length) throw new Error('No model')
    if (!models.value.includes(model.value)) model.value = models.value[0]!
    pick('own')
    save()
    emit('mood', 'wave')
  } catch (error) {
    failed.value = /Status 40[13]/.test(String(error)) ? 'locked' : 'fail'
    models.value = []
    model.value = ''
    emit('mood', 'idle')
  }
  joining.value = false
}
function part() {
  models.value = []
  model.value = ''
  key.value = ''
  pick(state.value === 'available' ? 'browser' : 'facts')
}

// The voice: only those that live on the device, so that nothing is sent.
const VOICE_KEY = 'guide-voice'
const aloud = ref(false)
const voices = ref<SpeechSynthesisVoice[]>([])
const voice = computed(() => voices.value.find((one) => one.default) ?? voices.value[0])
const listVoices = () => {
  voices.value = speechSynthesis
    .getVoices()
    .filter((one) => one.localService && one.lang.toLowerCase().startsWith(lang.value))
}
function speak(text: string) {
  if (!aloud.value || !voice.value) return
  speechSynthesis.cancel()
  const line = new SpeechSynthesisUtterance(text)
  line.voice = voice.value
  line.lang = voice.value.lang
  line.rate = 1.03
  line.onend = () => emit('mood', 'idle')
  speechSynthesis.speak(line)
}
function setAloud() {
  aloud.value = !aloud.value
  if (!aloud.value) speechSynthesis.cancel()
  else if (talk.value.at(-1)?.text) speak(talk.value.at(-1)!.text)
  try {
    localStorage.setItem(VOICE_KEY, String(aloud.value))
  } catch {
    /* Storage can be off. */
  }
}

// The session opens with the panel, so that the first answer comes sooner.
onMounted(async () => {
  if ('speechSynthesis' in window) {
    listVoices()
    speechSynthesis.addEventListener('voiceschanged', listVoices)
  }
  try {
    aloud.value = localStorage.getItem(VOICE_KEY) === 'true'
    const saved = JSON.parse(localStorage.getItem(BRAIN_KEY) ?? 'null') as {
      kind?: Kind
      base?: string
      model?: string
    } | null
    if (saved?.kind && ['facts', 'browser', 'own'].includes(saved.kind)) {
      kind.value = saved.kind
      if (saved.base) base.value = cleanBase(saved.base)
      if (saved.kind === 'own' && saved.model) {
        model.value = saved.model
        models.value = [saved.model]
      }
    }
  } catch {
    kind.value = 'browser'
  }
  state.value = await modelState(lang.value)
  if (kind.value === 'own') await check()
  if (smart.value) session = await start().catch(() => undefined)
})
onBeforeUnmount(() => {
  stop?.abort()
  session?.destroy()
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel()
    speechSynthesis.removeEventListener('voiceschanged', listVoices)
  }
  emit('hush')
  emit('mood', 'idle')
})

async function turnOn() {
  waiting.value = true
  emit('mood', 'think')
  try {
    session = await openModel(lang.value, (value) => {
      share.value = value
    })
    state.value = 'available'
    kind.value = 'browser'
    save()
    emit('mood', 'wave')
  } catch {
    state.value = 'unavailable'
    emit('mood', 'idle')
  }
  waiting.value = false
}
/** The big surprise, on demand only: another material and another light. One click takes it back. */
const { look, travel, surprise } = useLook()
function dressUp(question: string) {
  const before = { ...look.value }
  const others = materials.filter((one) => one !== before.material)
  const next = others[Math.floor(Math.random() * others.length)]!
  surprise(next)
  words.value = ''
  const text = d.value.dressed(t.value.look.materials[next])
  talk.value.push({ question, text, links: [], before })
  emit('mood', 'wave')
  emit('say', text)
  speak(text)
  show()
}
const show = () => nextTick(() => end.value?.scrollIntoView({ block: 'nearest' }))
async function send(text = words.value) {
  const question = text.trim()
  if (!question || busy.value) return
  if (/^\W*(surpri[sz]|surpren)/i.test(question)) {
    dressUp(question)
    return
  }
  const chat = smallTalk(question)
  if (chat) {
    const text =
      chat === 'self'
        ? d.value.self(!smart.value ? '' : kind.value === 'own' ? model.value : d.value.onDevice)
        : d.value[chat]
    words.value = ''
    talk.value.push({ question, text, links: [] })
    emit('hush')
    emit('mood', 'wave')
    emit('say', text)
    speak(text)
    show()
    return
  }
  busy.value = true
  words.value = ''
  emit('hush')
  emit('mood', 'think')
  if (kind.value === 'own' && lost.value) await check()
  // « And before? »: a short question goes on with the last one.
  const last = talk.value.at(-1)?.question
  const first = factsFor(question)
  const facts = !first.length && last && question.split(' ').length < 6 ? factsFor(`${last} ${question}`, 2) : first
  const pages = await siteIndex()
    .then((site) => passages(question, site.pages, lang.value, route.path))
    .catch(() => [])
  const links = [
    ...facts
      .slice(0, 1)
      .map((fact) => ({ title: d.value.more, path: to(typeof fact.to === 'string' ? fact.to : fact.to[lang.value]) })),
    ...pages,
  ]
    .filter((link, i, all) => all.findIndex((one) => one.path.split('#')[0] === link.path.split('#')[0]) === i)
    .slice(0, facts.length ? 2 : 3)
  talk.value.push({ question, text: '', links: [], lost: !facts.length && !pages.length })
  const mine = talk.value.at(-1)!
  show()
  // What the site knows for sure, when no model can put it into words.
  const sure = facts[0]?.[lang.value] ?? (pages.length ? d.value.pages : d.value.none)
  const write = (value: string) => {
    if (!mine.text) emit('mood', 'talk')
    emit('say', value.slice(mine.text.length))
    mine.text = value
    show()
  }
  stop = new AbortController()
  // Nothing on this site: a model could only guess.
  if (!smart.value || (!facts.length && !pages.length)) write(sure)
  else {
    const prompt = promptFor(question, facts, pages, lang.value, kind.value === 'own')
    let why = ''
    for (let attempt = 0; attempt < 2 && !stop.signal.aborted; attempt++) {
      // A session can be closed by the browser, or be full: the second try has a new one.
      try {
        session ??= await start()
        mine.text = await askModel(session, prompt, stop.signal, write)
        break
      } catch (error) {
        if (stop.signal.aborted) break
        console.warn('Local model:', error)
        why = (error as Error).message
        session?.destroy()
        session = undefined
        mine.text = ''
        emit('hush')
        if ((error as Error).name === 'TimeoutError') break
      }
    }
    if (!mine.text && !stop.signal.aborted) {
      if (kind.value === 'own') {
        await check()
        lost.value ||= d.value.brain.lost.said(model.value, why)
      }
      write(sure)
    }
  }
  mine.links = links
  busy.value = false
  emit('mood', 'idle')
  speak(mine.text)
  show()
}
function changeModel() {
  pick('own')
  save()
}
function chooseServer(address: string) {
  base.value = address
  failed.value = ''
}
function undo(message: (typeof talk.value)[number]) {
  if (message.before) travel(message.before)
  message.before = undefined
}
</script>

<template>
  <div>
    <div class="mb-4 flex items-center gap-2">
      <div class="seg flex-1" role="group" :aria-label="t.guide.name">
        <button
          v-for="(icon, id) in VIEWS"
          :key="id"
          type="button"
          :data-hint="`view-${id}`"
          class="view"
          :class="view === id && 'key'"
          :aria-pressed="view === id"
          @click="view = id"
        >
          <UIcon :name="icon" /><span>{{ d.views[id] }}</span>
        </button>
      </div>
      <UButton
        v-if="voice"
        :icon="aloud ? 'i-lucide-volume-2' : 'i-lucide-volume-x'"
        :aria-label="aloud ? d.quiet : d.voice"
        :data-hint="aloud ? 'quiet' : 'voice'"
        :aria-pressed="aloud"
        color="neutral"
        variant="ghost"
        @click="setAloud"
      />
    </div>
    <div v-if="view === 'agent'">
      <p class="its">{{ d.agent }}</p>
      <ConnectAgent class="connect" />
      <UButton
        :to="to('connect/')"
        :label="d.agentMore"
        trailing-icon="i-lucide-arrow-right"
        color="neutral"
        variant="link"
        class="mt-3 px-0"
      />
    </div>
    <div v-else-if="view === 'brain'">
      <h2 class="text-base font-semibold text-highlighted">{{ d.brain.title }}</h2>
      <div class="mt-3 grid gap-2">
        <button
          type="button"
          class="brain"
          :class="kind === 'facts' && 'chosen'"
          :aria-pressed="kind === 'facts'"
          @click="pick('facts')"
        >
          <UIcon name="i-lucide-list-checks" /><span
            ><b>{{ d.brain.facts }}</b
            >{{ d.brain.factsNote }}</span
          >
        </button>
        <button
          type="button"
          class="brain"
          :class="kind === 'browser' && state !== 'unavailable' && 'chosen'"
          :aria-pressed="kind === 'browser' && state !== 'unavailable'"
          :disabled="state === 'unavailable'"
          @click="pick('browser')"
        >
          <UIcon name="i-lucide-monitor-smartphone" /><span
            ><b>{{ d.brain.browser }}</b
            >{{ state === 'unavailable' ? d.brain.browserNone : d.brain.browserNote }}</span
          >
        </button>
        <div class="brain own" :class="kind === 'own' && model && 'chosen'">
          <UIcon name="i-lucide-server" />
          <div class="min-w-0 flex-1">
            <b>{{ d.brain.own }}</b><span>{{ d.brain.ownNote }}</span>
            <template v-if="kind === 'own' && model">
              <p v-if="lost" class="mt-2 font-semibold text-error" role="alert">{{ lost }}</p>
              <p v-else class="mt-2 flex items-center gap-1.5 font-semibold text-highlighted">
                <UIcon name="i-lucide-check" class="ok" />{{ d.brain.connected }}
              </p>
              <select v-model="model" class="field mt-2" :aria-label="d.brain.model" @change="changeModel">
                <option v-if="!models.includes(model)" disabled>{{ model }}</option>
                <option v-for="one in models" :key="one">{{ one }}</option>
              </select>
              <UButton :label="d.brain.leave" size="sm" color="neutral" variant="outline" class="mt-2" @click="part" />
            </template>
            <form v-else class="mt-3 grid gap-2" @submit.prevent="join">
              <div class="flex flex-wrap gap-1.5">
                <UButton
                  v-for="one in servers"
                  :key="one.name"
                  :data-hint="one.base"
                  size="xs"
                  color="neutral"
                  :variant="base === one.base ? 'solid' : 'outline'"
                  :aria-pressed="base === one.base"
                  @click="chooseServer(one.base)"
                  >{{ one.name
                  }}<small v-if="one.base.match(/:\d+/)" class="font-mono opacity-75">{{
                    one.base.match(/:\d+/)![0]
                  }}</small></UButton
                >
              </div>
              <UInput v-model="base" type="url" :aria-label="d.brain.address" required /><UInput
                v-model="key"
                type="password"
                autocomplete="off"
                :aria-label="d.brain.key"
                :placeholder="`${d.brain.key}. ${d.brain.keyHint}`"
              />
              <p class="text-xs">
                {{ help }}<template v-if="remote || key"> {{ d.brain.keyNote }}</template>
              </p>
              <p v-if="failed" class="text-xs font-semibold text-error" role="alert">{{ d.brain[failed] }}</p>
              <UButton
                type="submit"
                :label="d.brain.connect"
                icon="i-lucide-plug"
                color="neutral"
                :loading="joining"
                class="w-fit"
              />
            </form>
          </div>
        </div>
      </div>
    </div>
    <template v-else>
      <div v-if="talk.length" class="mb-4 space-y-4" aria-live="polite" :aria-busy="busy">
        <div v-for="(one, i) in talk" :key="i" class="space-y-2">
          <p class="mine">{{ one.question }}</p>
          <p class="its">{{ one.text || d.thinking }}</p>
          <div v-if="one.text" class="flex flex-wrap items-center gap-1.5">
            <UButton
              v-for="link in one.links"
              :key="link.path"
              :to="link.path"
              :label="link.title"
              trailing-icon="i-lucide-arrow-right"
              size="xs"
              color="neutral"
              variant="outline"
              class="max-w-full"
              :ui="{ label: 'truncate' }"
            /><UButton
              v-if="one.before"
              :label="d.undo"
              icon="i-lucide-undo-2"
              size="xs"
              color="neutral"
              variant="outline"
              @click="undo(one)"
            /><UButton
              v-if="one.lost"
              :to="to('hello/')"
              :label="d.write"
              icon="i-lucide-mail"
              size="xs"
              color="neutral"
              variant="outline"
            />
          </div>
        </div>
        <span ref="end" />
      </div>
      <template v-else>
        <p class="its">{{ d.hi }}</p>
        <ul class="my-4 flex flex-wrap gap-1.5">
          <li v-for="one in tries" :key="one">
            <UButton :label="one" size="sm" color="neutral" variant="outline" @click="send(one)" />
          </li>
          <li>
            <UButton
              :label="d.others"
              icon="i-lucide-dices"
              size="sm"
              color="neutral"
              variant="ghost"
              @click="shuffle"
            />
          </li>
          <li>
            <UButton
              :label="t.look.surprise"
              icon="i-lucide-wand-sparkles"
              size="sm"
              color="neutral"
              variant="ghost"
              @click="send(t.look.surprise)"
            />
          </li>
        </ul>
      </template>
      <form class="flex items-center gap-2" @submit.prevent="send()">
        <UInput
          v-model="words"
          :aria-label="d.talk"
          :placeholder="d.example"
          maxlength="500"
          size="lg"
          class="min-w-0 flex-1"
          autofocus
        />
        <UButton
          v-if="busy && smart"
          type="button"
          icon="i-lucide-square"
          size="lg"
          color="neutral"
          :aria-label="d.stop"
          @click="stop?.abort()"
        /><UButton v-else type="submit" icon="i-lucide-arrow-up" size="lg" color="neutral" :aria-label="d.send" />
      </form>
      <div v-if="kind === 'browser' && (state === 'downloadable' || state === 'downloading')" class="offer mt-4">
        <p class="text-sm text-toned">{{ d.offer }}</p>
        <UButton
          v-if="!waiting"
          :label="d.turnOn"
          icon="i-lucide-sparkles"
          color="primary"
          class="mt-3"
          @click="turnOn"
        />
        <UProgress v-else :model-value="Math.round(share * 100)" class="mt-3" :aria-label="d.loading" />
      </div>
      <ul v-if="!talk.length" class="mt-4 grid gap-0.5">
        <li v-for="one in places" :key="one.to">
          <UButton
            :to="to(one.to)"
            :label="one.label"
            :icon="one.icon"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
          />
        </li>
        <li>
          <UButton
            :label="t.watch"
            icon="i-lucide-mouse-pointer-2"
            color="neutral"
            variant="ghost"
            block
            class="justify-start"
            @click="emit('visit')"
          />
        </li>
      </ul>
    </template>
    <p
      v-if="view !== 'brain' || !lost"
      class="mt-4 border-t border-default pt-3 text-xs text-muted"
      :class="lost && 'font-semibold text-error'"
      aria-live="polite"
    >
      {{ note }}
    </p>
    <div class="mt-3 flex flex-wrap gap-2">
      <UButton
        :label="d.hide"
        icon="i-lucide-panel-right-close"
        size="sm"
        color="neutral"
        variant="outline"
        @click="emit('hide')"
      /><UButton
        :data-hint="d.wakeUp"
        :label="d.sleep"
        icon="i-lucide-moon"
        size="sm"
        color="neutral"
        variant="outline"
        @click="emit('sleep')"
      />
    </div>
  </div>
</template>

<style scoped>
.mine,
.its {
  width: fit-content;
  max-width: 88%;
  padding: 0.6rem 0.95rem;
  border-radius: 1.15rem;
  line-height: 1.45;
  color: var(--ui-text-highlighted);
}
.mine {
  margin-left: auto;
  border-bottom-right-radius: 0.4rem;
  background: var(--person-soft);
}
.its {
  border-bottom-left-radius: 0.4rem;
  background: var(--agent-soft);
}
.offer {
  padding: 0.9rem 1rem;
  border-radius: var(--r-in);
  background: var(--agent-soft);
}
.seg {
  display: grid;
  grid-template-columns: repeat(3, auto);
}
.view {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.45rem 0.4rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.view .iconify {
  flex: none;
}
.brain {
  display: flex;
  gap: 0.75rem;
  width: 100%;
  padding: 0.8rem 0.95rem;
  border-radius: var(--r-in);
  text-align: left;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--ui-text-toned);
  background: var(--ui-bg-elevated);
  cursor: pointer;
}
.brain b {
  display: block;
  font-size: 0.9375rem;
  color: var(--ui-text-highlighted);
}
.brain > .iconify {
  flex: none;
  margin-top: 0.15rem;
  font-size: 1.2rem;
  color: var(--ui-text-highlighted);
}
.brain:disabled {
  opacity: 0.6;
  cursor: default;
}
.own {
  cursor: default;
}
.ok {
  color: var(--ui-success);
}
.field {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 99px;
  color: var(--ui-text-highlighted);
  background: var(--ui-bg);
  border: 1px solid var(--ui-border-accented);
}
.connect {
  margin-top: 0.75rem;
  padding: 0.75rem;
  box-shadow: none;
}
</style>
