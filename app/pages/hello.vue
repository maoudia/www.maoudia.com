<script setup lang="ts">
// The first message, written by the visitor or drafted by their agent. It stays in the browser: the draft arrives behind the #, and a person sends it from their own mailbox.
const { t, lang } = useSite()
const route = useRoute()
const words = computed(() => t.value.hello)
const fields = ['need', 'who', 'success'] as const
const form = reactive({ need: '', who: '', success: '', name: '' })
const drafted = ref(false)
const done = ref(false)
const answers = computed(() =>
  fields.map((key) => ({ ask: words.value[key], text: form[key].trim() })).filter((one) => one.text),
)
const subject = computed(() => form.need.trim().split(/[\n.]/)[0]!.slice(0, 70) || words.value.subject)
const plain = computed(() =>
  [
    words.value.opening,
    ...answers.value.map((one) => `${one.ask}\n${one.text}`),
    `${words.value.closing}${form.name.trim() ? `\n${form.name.trim()}` : ''}`,
  ].join('\n\n'),
)
const query = (names: [string, string]) =>
  `${names[0]}=${encodeURIComponent(subject.value)}&${names[1]}=${encodeURIComponent(plain.value)}`
const mail = computed(() => `mailto:${site.email}?${query(['subject', 'body'])}`)
const gmail = computed(() => `https://mail.google.com/mail/?view=cm&fs=1&to=${site.email}&${query(['su', 'body'])}`)
function read() {
  const draft = new URLSearchParams(route.hash.slice(1))
  if (!draft.has('need')) return
  for (const key of fields) form[key] = (draft.get(key) ?? '').slice(0, 600)
  drafted.value = true
}
onMounted(read)
watch(() => route.hash, read)
watch(plain, () => {
  done.value = false
})
/** The letter with its colors. A mailbox only keeps styles that are written on each element. */
async function copy() {
  const safe = (value: string) => value.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\n/g, '<br>')
  const font = 'font-family:Helvetica,Arial,sans-serif;color:#0f172a'
  const html = `<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;border:1px solid #e2e8f0;border-radius:18px;${font}"><tr><td style="height:8px;background:#ff6900;border-radius:18px 0 0 0;width:50%"></td><td style="height:8px;background:#2b7fff;border-radius:0 18px 0 0"></td></tr><tr><td colspan="2" style="padding:28px 30px;${font};font-size:16px;line-height:1.55"><p style="margin:0 0 20px">${safe(words.value.opening)}</p>${answers.value.map((one, i) => `<p style="margin:0 0 4px;font-size:13px;font-weight:bold;color:${i === 1 ? '#1d4ed8' : '#c2410c'}">${safe(one.ask)}</p><p style="margin:0 0 20px">${safe(one.text)}</p>`).join('')}<p style="margin:0">${safe(words.value.closing)}<br><b>${safe(form.name.trim())}</b></p></td></tr></table>`
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([plain.value], { type: 'text/plain' }),
      }),
    ])
  } catch {
    await navigator.clipboard.writeText(plain.value)
  }
  done.value = true
}
usePageSeo({
  title: t.value.hello.title,
  description: t.value.hello.text,
  other: lang.value === 'fr' ? '/hello/' : '/fr/hello/',
})
</script>

<template>
  <UContainer class="pt-10 pb-24 lg:pt-16">
    <h1 class="display text-5xl sm:text-6xl">{{ words.title }}</h1>
    <p class="mt-5 max-w-2xl text-lg text-toned">{{ words.text }}</p>
    <UAlert v-if="drafted" icon="i-lucide-bot" color="primary" variant="subtle" :title="words.drafted" class="mt-8" />
    <div class="mt-10 grid items-start gap-6 lg:grid-cols-2">
      <form class="pane r-pane space-y-6 p-5 sm:p-8" @submit.prevent>
        <div v-for="(key, i) in fields" :key="key">
          <label :for="key" class="font-semibold text-highlighted">{{ words[key] }}</label>
          <textarea
            :id="key"
            v-model="form[key]"
            maxlength="600"
            :placeholder="words.hints[i]"
            class="well mt-2 block min-h-24 w-full resize-y rounded-(--r-in) p-4 text-default placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary"
          />
        </div>
        <div>
          <label for="name" class="font-semibold text-highlighted">{{ words.name }}</label>
          <input
            id="name"
            v-model="form.name"
            maxlength="80"
            autocomplete="name"
            :placeholder="words.nameHint"
            class="well mt-2 block w-full rounded-(--r-in) px-4 py-3 text-default placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary"
          />
        </div>
      </form>
      <section class="letter r-pane" :aria-label="words.message">
        <div class="band"><img src="/images/brand/avatar-small.webp" alt="" width="240" height="269" /></div>
        <div class="p-6 sm:p-9">
          <dl class="heads">
            <dt>{{ words.to }}</dt>
            <dd>
              <a :href="contact" class="underline decoration-(--ui-border-accented) underline-offset-4">{{
                site.email
              }}</a>
            </dd>
            <dt>{{ words.about }}</dt>
            <dd class="wrap-anywhere">{{ subject }}</dd>
          </dl>
          <p class="mt-6 text-lg text-highlighted">{{ words.opening }}</p>
          <p v-if="!answers.length" class="mt-5 text-muted">{{ words.empty }}</p>
          <TransitionGroup name="line"
            ><div v-for="(one, i) in answers" :key="one.ask" class="mt-5">
              <p class="ask" :class="i === 1 && 'blue'">{{ one.ask }}</p>
              <p class="mt-1 whitespace-pre-wrap text-lg wrap-anywhere text-highlighted">{{ one.text }}</p>
            </div></TransitionGroup
          >
          <p class="mt-6 text-lg text-highlighted">
            {{ words.closing }}<br /><b class="display">{{ form.name }}</b>
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <UButton :to="mail" external :label="words.send" icon="i-lucide-mail" size="xl" color="neutral" />
            <UButton
              :to="gmail"
              target="_blank"
              :label="words.gmail"
              size="xl"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-up-right"
            />
            <UButton
              :label="done ? words.copied : words.copy"
              :icon="done ? 'i-lucide-check' : 'i-lucide-copy'"
              size="xl"
              color="neutral"
              variant="ghost"
              @click="copy"
            />
          </div>
          <UButton
            :to="site.linkedin"
            target="_blank"
            :label="words.linkedin"
            icon="i-simple-icons-linkedin"
            color="neutral"
            variant="link"
            class="mt-4 px-0"
          />
        </div>
      </section>
    </div>
  </UContainer>
</template>

<style scoped>
.letter {
  overflow: hidden;
  background: var(--ui-bg);
  box-shadow:
    0 0 0 1px var(--ui-border),
    0 2rem 4rem -2rem color-mix(in oklab, var(--shade) 60%, transparent);
}
.band {
  display: flex;
  justify-content: center;
  height: 8.5rem;
  padding-top: 0.6rem;
  background: linear-gradient(100deg, #ffd9bd, #f3d9ee 50%, #bcd6ff);
}
.band img {
  width: auto;
  height: 9.5rem;
}
.heads {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.35rem 1rem;
  padding-bottom: 1.1rem;
  border-bottom: 1px solid var(--ui-border);
}
.heads dt {
  color: var(--ui-text-muted);
}
.heads dd {
  font-weight: 600;
  color: var(--ui-text-highlighted);
}
.ask {
  font-size: 0.875rem;
  font-weight: 650;
  color: light-dark(#b93b04, #ff9a5c);
}
.blue {
  color: light-dark(#1d4ed8, #7db4ff);
}
@media (prefers-reduced-motion: no-preference) {
  .line-enter-active {
    transition:
      opacity 0.4s,
      transform 0.4s;
  }
  .line-enter-from {
    opacity: 0;
    transform: translateY(0.6rem);
  }
}
</style>
