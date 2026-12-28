<script setup lang="ts">
// The server of the visitor: a form to connect it, then its models.
import { servers } from '~/assistant/own-model'

const props = defineProps<{ brain: GuideBrainState }>()
const { lang } = useSite()
const words = computed(() => guideText[lang.value].brain)
const { kind, pickOwn, join, part } = props.brain
const { base, model, models, key, joining, failed, lost, remote, help, choose } = props.brain.own
const portOf = (address: string) => address.match(/:\d+/)?.[0]
</script>

<template>
  <div>
    <b>{{ words.own }}</b><span>{{ words.ownNote }}</span>
    <template v-if="kind === 'own' && model">
      <p v-if="lost" class="mt-2 font-semibold text-error" role="alert">{{ lost }}</p>
      <p v-else class="mt-2 flex items-center gap-1.5 font-semibold text-highlighted">
        <UIcon name="i-lucide-check" class="ok" />{{ words.connected }}
      </p>
      <select v-model="model" class="field mt-2" :aria-label="words.model" @change="pickOwn">
        <option v-if="!models.includes(model)" disabled>{{ model }}</option>
        <option v-for="one in models" :key="one">{{ one }}</option>
      </select>
      <UButton :label="words.leave" size="sm" color="neutral" variant="outline" class="mt-2" @click="part" />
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
          @click="choose(one.base)"
          >{{ one.name
          }}<small v-if="portOf(one.base)" class="font-mono opacity-75">{{ portOf(one.base) }}</small></UButton
        >
      </div>
      <UInput v-model="base" type="url" :aria-label="words.address" required /><UInput
        v-model="key"
        type="password"
        autocomplete="off"
        :aria-label="words.key"
        :placeholder="`${words.key}. ${words.keyHint}`"
      />
      <p class="text-xs">
        {{ help }}<template v-if="remote || key"> {{ words.keyNote }}</template>
      </p>
      <p v-if="failed" class="text-xs font-semibold text-error" role="alert">{{ words[failed] }}</p>
      <UButton
        type="submit"
        :label="words.connect"
        icon="i-lucide-plug"
        color="neutral"
        :loading="joining"
        class="w-fit"
      />
    </form>
  </div>
</template>

<style scoped>
b {
  display: block;
  font-size: 0.9375rem;
  color: var(--ui-text-highlighted);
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
</style>
