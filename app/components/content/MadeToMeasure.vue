<script setup lang="ts">
// A page made for one visitor: Symbiose picks blocks of the site for their need, then they change it by hand.
import { keyOf, LABS, type Block } from '~/assistant/composer'

const { lang } = useSite()
const { look, travel } = useLook()
const { data: pages } = await useRoles()
const texts = computed(() => pageText[lang.value].made)
const roles = (pages.value ?? []).map((role) => ({
  ...role,
  id: roleId(role.path),
  end: role.end ?? undefined,
  lang: lang.value,
  url: '',
}))
const { made, busy, before, compose, stop, move, remove, add, undress } = useComposer(roles)
const words = ref(made.value.need)
watch(
  () => made.value.need,
  (need) => {
    words.value = need
  },
)
const missing = computed(() => (made.value.need ? recall(made.value.need, roles).missing : []))
const wide = ({ kind }: Block) => ['lab', 'timeline', 'contact'].includes(kind)
const nameOf = (block: Block) => {
  if (block.kind === 'lab') return labs[lang.value].list.find(({ id }) => id === block.id)!.name
  if (block.kind === 'role') return firmOf(roles.find(({ id }) => id === block.id)!)
  if (block.kind === 'strengths') return pageText[lang.value].mind.lobes[block.lobe]
  return texts.value[block.kind as 'tools' | 'timeline' | 'contact']
}
/** What is not on the page yet. */
const more = computed(() => {
  const there = new Set(made.value.blocks.map(keyOf))
  const all: Block[] = [
    ...LABS.map((id) => ({ kind: 'lab' as const, id })),
    ...LOBES.map((lobe) => ({ kind: 'strengths' as const, lobe })),
    { kind: 'timeline' },
  ]
  return all.filter((block) => !there.has(keyOf(block)))
})
const by = computed(() => {
  const { by: who, model, failed, unsure } = made.value
  if (who === 'agent') return texts.value.byAgent
  if (who === 'model') return texts.value.byModel(model)
  if (failed) return texts.value.byRulesAfter(model)
  return unsure ? texts.value.unsure : texts.value.byRules
})
const wear = (material: Look['material']) => travel(variantsOf(material)[0]!.look)
</script>

<template>
  <div class="not-prose">
    <form class="pane r-pane p-5 sm:p-7" @submit.prevent="compose(words)">
      <label for="made-need" class="display text-xl sm:text-2xl">{{ texts.label }}</label>
      <div class="mt-4 flex flex-wrap gap-2">
        <UInput
          id="made-need"
          v-model="words"
          :placeholder="texts.ideas[0]"
          maxlength="600"
          autocomplete="off"
          size="xl"
          class="min-w-0 flex-1 basis-64"
        /><UButton
          v-if="busy"
          type="button"
          :label="texts.stop"
          icon="i-lucide-square"
          size="xl"
          color="neutral"
          @click="stop"
        /><UButton v-else type="submit" :label="texts.go" icon="i-lucide-wand-sparkles" size="xl" color="primary" />
      </div>
      <div class="mt-4 flex flex-wrap gap-2">
        <UButton
          v-for="idea in texts.ideas"
          :key="idea"
          :label="idea"
          size="sm"
          color="neutral"
          variant="outline"
          :disabled="busy"
          class="text-left"
          :ui="{ label: 'whitespace-normal' }"
          @click="compose(idea)"
        />
      </div>
    </form>

    <p class="mt-5 text-sm text-muted" aria-live="polite">
      <template v-if="busy">{{ made.model ? texts.writing(made.model) : texts.busy }}</template><template
        v-else-if="made.blocks.length"
        >{{ [by, missing.length && texts.missing(missing.join(', '))].filter(Boolean).join(' ') }}</template
      ><template v-else>{{ texts.start }}</template>
    </p>

    <template v-if="made.blocks.length">
      <div class="mt-4 flex flex-wrap items-center gap-2" role="group" :aria-label="texts.materials">
        <UButton
          v-for="material in materials"
          :key="material"
          :label="text[lang].look.materials[material]"
          size="sm"
          color="neutral"
          :variant="look.material === material ? 'solid' : 'outline'"
          :aria-pressed="look.material === material"
          @click="wear(material)"
        /><UButton
          v-if="before"
          :label="texts.undress"
          icon="i-lucide-undo-2"
          size="sm"
          color="neutral"
          variant="ghost"
          @click="undress"
        />
      </div>
      <TransitionGroup name="block" tag="ul" class="page mt-5" :aria-busy="busy">
        <li
          v-for="(block, i) in made.blocks"
          :key="keyOf(block)"
          class="pane r-pane relative min-w-0 p-5 pt-14 sm:p-7 sm:pt-14"
          :class="wide(block) && 'wide'"
          :data-block="keyOf(block)"
        >
          <div v-if="!busy" class="absolute top-3 right-3 flex" role="group" :aria-label="nameOf(block)">
            <UButton
              icon="i-lucide-arrow-up"
              :aria-label="`${texts.up} ${nameOf(block)}`"
              size="sm"
              color="neutral"
              variant="ghost"
              :disabled="i === 0"
              @click="move(block, -1)"
            /><UButton
              icon="i-lucide-arrow-down"
              :aria-label="`${texts.down} ${nameOf(block)}`"
              size="sm"
              color="neutral"
              variant="ghost"
              :disabled="i === made.blocks.length - 1"
              @click="move(block, 1)"
            /><UButton
              icon="i-lucide-x"
              :aria-label="`${texts.remove} ${nameOf(block)}`"
              size="sm"
              color="neutral"
              variant="ghost"
              @click="remove(block)"
            />
          </div>
          <MadeBlock :block="block" :roles="roles" :need="made.need" />
        </li>
      </TransitionGroup>
      <div v-if="!busy" class="mt-6">
        <h2 class="text-base font-semibold text-highlighted">{{ texts.add }}</h2>
        <div class="mt-3 flex flex-wrap gap-2">
          <UButton
            v-for="block in more"
            :key="keyOf(block)"
            :label="nameOf(block)"
            icon="i-lucide-plus"
            size="sm"
            color="neutral"
            variant="outline"
            @click="add(block)"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 1.25rem;
}
@media (min-width: 768px) {
  .page {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-flow: dense;
  }
  .wide {
    grid-column: 1 / -1;
  }
}
.block-enter-active {
  transition:
    opacity 0.45s,
    translate 0.45s;
}
.block-move {
  transition: transform 0.35s;
}
.block-enter-from {
  opacity: 0;
  translate: 0 1rem;
}
[data-still='true'] :is(.block-enter-active, .block-move) {
  transition: none;
}
@media (prefers-reduced-motion: reduce) {
  .block-enter-active,
  .block-move {
    transition: none;
  }
}
</style>
