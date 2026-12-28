<script setup lang="ts">
// Every neuron as a plain list, by part of the brain: the same content without the drawing.
defineProps<{ neurons: Neuron[]; since: (neuron: Neuron) => string }>()
const { lang } = useSite()
const texts = computed(() => pageText[lang.value].mind)
</script>

<template>
  <section>
    <h2 class="display text-3xl">{{ texts.all }}</h2>
    <p class="mt-2 max-w-2xl text-toned">{{ texts.source }}</p>
    <div class="mt-8 columns-1 gap-10 sm:columns-2 lg:columns-3">
      <div v-for="lobe in LOBES" :key="lobe" class="mb-9 break-inside-avoid">
        <h3 class="font-semibold text-highlighted">{{ texts.lobes[lobe] }}</h3>
        <ul class="mt-3 space-y-1.5">
          <template v-for="(neuron, i) in neurons" :key="i"
            ><li v-if="neuron.lobe === lobe && neuron.kind !== 'role'" class="flex items-center gap-2.5">
              <img
                v-if="neuronLogo(neuron)"
                :src="neuronLogo(neuron)"
                alt=""
                width="24"
                height="24"
                loading="lazy"
                class="size-6"
              /><i v-else class="grid size-6 place-items-center"
                ><UIcon
                  v-if="neuron.kind === 'strength'"
                  :name="lobeIcons[lobe]"
                  class="size-5"
                  :class="lobe === 'agents' ? 'text-(--agent)' : 'text-(--person)'" /><i
                  v-else
                  class="size-2 rounded-full bg-(--agent)"
              /></i>
              <span class="flex-1 text-highlighted">{{ neuron.name }}</span><span
                class="text-sm tabular-nums text-toned"
                >{{ since(neuron) }}</span
              >
            </li></template
          >
        </ul>
      </div>
    </div>
  </section>
</template>
