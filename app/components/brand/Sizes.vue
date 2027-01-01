<script setup lang="ts">
// The size of the drawing: a known format, or the numbers of the person.
const props = defineProps<{ kind: StudioKind; note?: string }>()
/** The id of a format, or `custom`. */
const chosen = defineModel<string>('chosen', { required: true })
const width = defineModel<number>('width', { required: true })
const height = defineModel<number>('height', { required: true })
const talk = defineModel<boolean>('talk', { required: true })
const room = defineModel<boolean>('room', { required: true })
const guides = defineModel<boolean>('guides', { required: true })
const { lang } = useSite()
const text = computed(() => studioText[lang.value])
const id = useId()
const groups = computed(() => {
  const list = formats[props.kind]
  return [...new Set(list.map((format) => format.group))].map((group) => ({
    id: group as keyof typeof text.value.groups,
    list: list.filter((format) => format.group === group),
  }))
})
const hasPhoto = computed(() => formats[props.kind].some((format) => format.id === chosen.value && format.photo))
</script>

<template>
  <section class="pane r-pane card">
    <h3>{{ text.size }}</h3>
    <div v-for="group in groups" :key="group.id" class="mb-4">
      <h4>{{ text.groups[group.id] }}</h4>
      <div class="chips">
        <BrandChip v-for="format in group.list" :key="format.id" :on="chosen === format.id" @pick="chosen = format.id"
          ><UIcon :name="format.icon" />{{ formatName(format, lang)
          }}<small>{{ format.w }}×{{ format.h }}</small></BrandChip
        >
      </div>
    </div>
    <BrandChip :on="chosen === 'custom'" @pick="chosen = 'custom'"
      ><UIcon name="i-lucide-ruler" />{{ text.custom }}</BrandChip
    >
    <div v-if="chosen === 'custom'" class="mt-4 flex gap-3">
      <label :for="`${id}w`" class="field"
        >{{ text.width }}<UInput :id="`${id}w`" v-model.number="width" type="number" min="16" max="4096" /></label
      ><label v-if="kind !== 'icon'" :for="`${id}h`" class="field"
        >{{ text.height }}<UInput :id="`${id}h`" v-model.number="height" type="number" min="16" max="4096"
      /></label>
    </div>
    <USwitch v-if="kind === 'wall'" v-model="talk" :label="text.withWords" class="mt-5" />
    <USwitch v-if="kind === 'banner' && hasPhoto" v-model="room" :label="text.room" class="mt-5" /><USwitch
      v-if="kind === 'banner' || kind === 'icon'"
      v-model="guides"
      :label="text.guides"
      class="mt-3"
    />
    <p v-if="note" class="mt-3 text-sm text-muted">{{ note }}</p>
  </section>
</template>

<style scoped>
h4 {
  margin-bottom: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--ui-text-toned);
}
small {
  font-size: 0.75rem;
  font-weight: 450;
}
</style>
