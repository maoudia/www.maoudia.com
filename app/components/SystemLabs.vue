<script setup lang="ts">
// One small thing to handle per kind of system. No rules to learn, no way to lose.
const { lang, to } = useSite()
const texts = computed(() => labs[lang.value])
const picked = ref<'price' | 'payment' | 'order' | 'address' | 'chain'>('price')
const lab = computed(() => texts.value.list.find((one) => one.id === picked.value)!)
</script>

<template>
  <section class="pane r-pane overflow-hidden" :aria-label="texts.list.map((one) => one.name).join(', ')">
    <div class="grid grid-cols-2 gap-2 border-b border-default p-3 sm:grid-cols-3 lg:grid-cols-5" role="group">
      <button
        v-for="one in texts.list"
        :key="one.id"
        type="button"
        class="lab"
        :class="one.id === picked && 'on'"
        :aria-pressed="one.id === picked"
        @click="picked = one.id as typeof picked"
      >
        <UIcon :name="one.icon" class="size-5 shrink-0" />{{ one.name }}
      </button>
    </div>
    <div class="grid lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div class="p-5 sm:p-8">
        <p class="text-sm text-muted">{{ lab.where }}</p>
        <h3 class="display mt-1 text-2xl sm:text-3xl">{{ lab.ask }}</h3>
        <p class="mt-2 text-toned">{{ lab.text }}</p>
        <div class="mt-6 lg:min-h-96">
          <LabsPrice v-if="picked === 'price'" /><LabsFlow
            v-else-if="picked === 'payment' || picked === 'order'"
            :key="picked"
            :story="texts[picked]"
          /><LabsAddress v-else-if="picked === 'address'" /><LabsNetwork v-else />
        </div>
      </div>
      <aside class="flex flex-col justify-between gap-6 border-t border-default p-5 sm:p-8 lg:border-t-0 lg:border-l">
        <div>
          <p class="display text-xl leading-snug">{{ lab.lesson }}</p>
          <p class="mt-8 text-sm text-muted">{{ texts.real }}</p>
          <ul class="mt-3 space-y-3">
            <li v-for="point in lab.points" :key="point" class="flex gap-2.5 text-toned">
              <UIcon name="i-lucide-check" class="mt-1 size-4 shrink-0 text-success" />{{ point }}
            </li>
          </ul>
        </div>
        <div>
          <ULink
            v-if="lab.role"
            :to="`${to('experience/')}#${lab.role}`"
            class="font-medium text-primary underline underline-offset-4"
            >{{ texts.role }}</ULink
          >
          <p class="mt-3 text-sm text-muted">{{ texts.note }}</p>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.lab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.7rem 0.6rem;
  line-height: 1.15;
  font-weight: 600;
  color: var(--ui-text-toned);
  border-radius: 99px;
  cursor: pointer;
  transition: background 0.2s;
}
.lab:hover {
  color: var(--ui-text-highlighted);
}
.lab.on {
  background: var(--chip);
  color: var(--ui-text-highlighted);
  box-shadow: var(--chip-shadow);
}
.lab.on .iconify {
  color: var(--person);
}
.lab:focus-visible {
  outline: 2px solid var(--ui-primary);
}
</style>
