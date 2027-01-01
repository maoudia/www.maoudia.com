<script setup lang="ts">
// One block of a page made to measure. Its words come from the site, never from a model.
import type { Block, ComposerRole } from '~/assistant/composer'

const props = defineProps<{ block: Block; roles: (ComposerRole & RolePage)[]; need: string }>()
const { lang, t, to } = useSite()
const texts = computed(() => pageText[lang.value].made)
const names = computed(() => pageText[lang.value].mind)
const lab = computed(() => {
  const { block } = props
  return block.kind === 'lab' ? labs[lang.value].list.find(({ id }) => id === block.id) : undefined
})
const role = computed(() => {
  const { block } = props
  return block.kind === 'role' ? props.roles.find(({ id }) => id === block.id) : undefined
})
/** Each strength once, with the proof of its last role. Work with a team comes before personal projects. */
const OWN = ['board', 'local', 'page']
const proofs = computed(() => {
  const { block } = props
  if (block.kind !== 'strengths') return []
  const own = (one: RolePage) => Number(OWN.includes(one.world))
  const sorted = [...props.roles].sort((a, b) => own(b) - own(a))
  const all = sorted.flatMap((one) =>
    one.brings.filter(({ lobe }) => lobe === block.lobe).map((item) => ({ ...item, role: one })),
  )
  return [...new Map(all.map((item) => [item.name, item])).values()].reverse().slice(0, 4)
})
const tools = computed(() => {
  const { block } = props
  if (block.kind !== 'tools') return []
  return block.names.map((name) => ({
    name,
    since: sinceOf(
      name,
      props.roles.filter(({ stack }) => stack.includes(name)),
    ),
  }))
})
</script>

<template>
  <div v-if="lab">
    <p class="text-sm text-muted">{{ texts.lab }}</p>
    <h2 class="display mt-1 text-2xl">{{ lab.ask }}</h2>
    <p class="mt-2 text-toned">{{ lab.text }}</p>
    <div class="mt-6">
      <LabsPrice v-if="lab.id === 'price'" /><LabsAddress v-else-if="lab.id === 'address'" /><LabsNetwork
        v-else-if="lab.id === 'chain'"
      /><LabsFlow v-else :story="labs[lang][lab.id as 'payment' | 'order']" />
    </div>
    <p class="mt-6 font-medium text-highlighted">{{ lab.lesson }}</p>
    <p class="mt-2 text-sm text-muted">{{ labs[lang].note }}</p>
  </div>
  <div v-else-if="role">
    <p class="text-sm text-muted">{{ yearsOf(role) }}</p>
    <h2 class="display mt-1 text-xl">{{ role.title }}</h2>
    <p class="mt-0.5 text-toned">{{ role.company }}</p>
    <p class="mt-3">{{ role.summary }}</p>
    <ULink
      :to="`${to('experience/')}#${role.id}`"
      class="mt-4 inline-block font-medium text-primary underline underline-offset-4"
      >{{ labs[lang].role }}</ULink
    >
  </div>
  <div v-else-if="block.kind === 'strengths'">
    <h2 class="display flex items-center gap-2.5 text-xl">
      <UIcon :name="lobeIcons[block.lobe]" class="size-5 text-(--person)" />{{ names.lobes[block.lobe] }}
    </h2>
    <ul class="mt-4 space-y-3">
      <li v-for="item in proofs" :key="item.name">
        <b class="font-semibold text-highlighted">{{ item.name }}</b>
        <span class="block text-sm text-toned">{{ item.proof }}</span>
        <span class="block text-xs text-muted">{{ firmOf(item.role) }}, {{ yearsOf(item.role) }}</span>
      </li>
    </ul>
  </div>
  <div v-else-if="block.kind === 'tools'">
    <h2 class="display text-xl">{{ texts.tools }}</h2>
    <ul class="mt-4 space-y-2">
      <li v-for="item in tools" :key="item.name" class="flex items-center gap-3">
        <img
          v-if="logoOf(item.name)"
          :src="logoOf(item.name)"
          alt=""
          width="24"
          height="24"
          class="size-6 rounded-[5px] bg-white"
        /><UIcon v-else name="i-lucide-wrench" class="size-5 text-muted" />
        <span class="font-medium text-highlighted">{{ item.name }}</span><span class="ml-auto text-sm text-muted">{{
          t.match.since(item.since)
        }}</span>
      </li>
    </ul>
  </div>
  <div v-else-if="block.kind === 'timeline'">
    <h2 class="display text-xl">{{ texts.timeline }}</h2>
    <ol class="line mt-5">
      <li v-for="one in roles" :key="one.id">
        <b>{{ yearsOf(one) }}</b><ULink :to="`${to('experience/')}#${one.id}`" class="underline underline-offset-4">{{
          firmOf(one)
        }}</ULink
        ><span>{{ one.title }}</span>
      </li>
    </ol>
  </div>
  <div v-else class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 class="display text-xl">{{ texts.contact }}</h2>
      <p class="mt-1 text-toned">{{ texts.contactText }}</p>
    </div>
    <UButton :to="helloPath({ need, lang })" :label="texts.write" icon="i-lucide-pen-line" color="primary" size="lg" />
  </div>
</template>

<style scoped>
.line {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 1.25rem 1rem;
}
.line li {
  display: grid;
  align-content: start;
  gap: 0.15rem;
  padding-top: 0.7rem;
  border-top: 3px solid var(--agent);
  font-size: 0.875rem;
  line-height: 1.35;
}
.line li:nth-child(even) {
  border-color: var(--person);
}
.line b {
  color: var(--ui-text-highlighted);
}
.line span {
  color: var(--ui-text-muted);
}
</style>
