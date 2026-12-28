<script setup lang="ts">
// What is lit, in words: what is in view, or the answer to the need, or how to start.
defineProps<{
  panel?: ReturnType<typeof panelOf>
  answer?: ReturnType<typeof recall>
  need: string
  /** How many skills and strengths are lit. */
  small: number
}>()
const emit = defineEmits<{ pick: [i: number]; close: []; clear: [] }>()
const { t, lang } = useSite()
const texts = computed(() => pageText[lang.value].mind)
</script>

<template>
  <div class="answer">
    <template v-if="panel">
      <p class="flex items-start justify-between gap-3">
        <span class="display text-2xl">{{ panel.title }}</span><button
          type="button"
          class="close"
          :aria-label="texts.again"
          @click="emit('close')"
        >
          <UIcon name="i-lucide-x" class="size-4" />
        </button>
      </p>
      <p v-if="panel.under" class="soft mt-1">{{ panel.under }}</p>
      <p v-if="panel.text" class="mt-2">{{ panel.text }}</p>
      <ul v-if="panel.proofs.length" class="mt-4 space-y-3">
        <li v-for="item in panel.proofs" :key="item.i">
          <button type="button" class="proof" @click="emit('pick', item.i)">
            <b>{{ item.name }}</b><span>{{ item.proof }}</span>
          </button>
        </li>
      </ul>
      <template v-if="panel.tools.length">
        <p class="soft mt-4">{{ texts.tools }}</p>
        <p class="mt-2 flex flex-wrap gap-1.5">
          <button v-for="tool in panel.tools" :key="tool.i" type="button" class="idea" @click="emit('pick', tool.i)">
            <img v-if="neuronLogo(tool)" :src="neuronLogo(tool)" alt="" width="20" height="20" />{{ tool.name }}
          </button>
        </p>
      </template>
    </template>
    <template v-else-if="answer">
      <p class="flex items-start justify-between gap-3">
        <span class="display text-2xl"
          ><template v-if="small">{{ small }} {{ texts.neurons }}</template
          ><template v-else>{{ texts.none }}</template></span
        ><button type="button" class="close" :aria-label="texts.again" @click="emit('clear')">
          <UIcon name="i-lucide-x" class="size-4" />
        </button>
      </p>
      <ul v-if="answer.found.length" class="mt-3 space-y-1.5">
        <li v-for="item in answer.found" :key="item.skill" class="flex items-center justify-between gap-4">
          <span class="flex items-center gap-2.5"
            ><img v-if="logoOf(item.skill)" :src="logoOf(item.skill)" alt="" width="26" height="26" />{{
              item.skill
            }}</span
          ><span class="soft tabular-nums">{{ t.match.since(item.since) }}</span>
        </li>
      </ul>
      <p v-if="answer.strengths.length" class="mt-3 flex flex-wrap gap-1.5">
        <span v-for="item in answer.strengths" :key="item" class="strong">{{ item }}</span>
      </p>
      <p v-if="answer.missing.length" class="soft mt-3">
        {{ texts.missing }}{{ lang === 'fr' ? ' :' : ':' }} {{ answer.missing.join(', ') }}
      </p>
      <a :href="helloPath({ need, lang })" class="contact key"
        ><UIcon name="i-lucide-pen-line" class="size-4" />{{ texts.contact }}</a
      >
    </template>
    <p v-else>{{ texts.hint }}</p>
  </div>
</template>

<style scoped>
.contact {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1rem;
  border-radius: 99px;
  font-weight: 620;
}
.contact {
  margin-top: 1.1rem;
}
.idea {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
.proof {
  display: block;
  width: 100%;
  text-align: left;
}
.proof b {
  display: block;
  color: color-mix(in oklab, var(--person) 55%, var(--ink));
  font-weight: 640;
}
.proof:hover b {
  text-decoration: underline;
}
.proof span {
  font-size: 0.875rem;
  line-height: 1.45;
}
.idea,
.strong {
  padding: 0.32rem 0.75rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  text-align: left;
  color: var(--ink);
  background: var(--chip);
  box-shadow: var(--chip-shadow);
}
.idea:not([aria-pressed='true']):hover {
  background: color-mix(in oklab, var(--agent) 22%, var(--ui-bg));
}
.strong {
  background: var(--person-soft);
  box-shadow: inset 0 0 0 1px var(--person);
}
button {
  cursor: pointer;
}
button:focus-visible,
.contact:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
.answer {
  position: relative;
  z-index: 2;
  margin: 0 1.25rem;
  padding: 1.25rem;
  border-radius: var(--r);
  background: var(--plate);
  box-shadow:
    inset 0 0 0 1px var(--rule),
    inset 0 1px 0 var(--lit);
  backdrop-filter: blur(18px) saturate(1.5);
}
.soft {
  font-size: 0.875rem;
  color: var(--soft);
}
.close {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: color-mix(in oklab, var(--ink) 10%, transparent);
  transition: background 0.2s;
  cursor: pointer;
}
.close:hover {
  background: color-mix(in oklab, var(--ink) 20%, transparent);
}
@media (min-width: 1024px) {
  .answer {
    width: 22rem;
    margin: 1.5rem 0 7rem 2rem;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--rule) transparent;
  }
}
</style>
