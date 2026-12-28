<script setup lang="ts">
// The visitor picks the sentence that sounds like their week. The answer says what they get, before any contact.
const props = defineProps<{ /** Already on the page of the services. */ here?: boolean }>()
const { t, lang, to } = useSite()
const texts = computed(() => t.value.finder)
const at = ref(0)
const one = computed(() => texts.value.list[at.value]!)
</script>

<template>
  <div class="pane r-pane mt-10 grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <div class="p-5 sm:p-7">
      <p class="font-semibold text-highlighted">{{ texts.ask }}</p>
      <div class="mt-4 space-y-1.5" role="group" :aria-label="texts.ask">
        <button
          v-for="(item, i) in texts.list"
          :key="item.say"
          type="button"
          class="say"
          :class="i === at && 'on'"
          :aria-pressed="i === at"
          @click="at = i"
        >
          <UIcon :name="item.icon" class="size-5 shrink-0" /><span>{{ item.say }}</span>
        </button>
      </div>
    </div>
    <div class="answer border-t border-default p-5 sm:p-8 lg:border-t-0 lg:border-l" aria-live="polite">
      <div :key="at">
        <p class="text-sm text-muted">{{ texts.answer }}</p>
        <h3 class="display mt-1 text-3xl">{{ one.name }}</h3>
        <ul class="mt-6 space-y-4">
          <li v-for="(item, i) in one.get" :key="item" class="get" :style="{ '--i': i }">
            <i><UIcon name="i-lucide-check" /></i>{{ item }}
          </li>
        </ul>
        <p class="mt-6 border-l-2 border-(--person) pl-4 font-medium text-highlighted">{{ one.keep }}</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <UButton
            :to="helloPath({ need: one.say, lang })"
            :label="texts.write"
            icon="i-lucide-pen-line"
            color="neutral"
            size="lg"
          />
          <UButton
            v-if="!props.here"
            :to="to('work-with-me/')"
            :label="t.offersLink"
            color="neutral"
            variant="ghost"
            size="lg"
            trailing-icon="i-lucide-arrow-right"
          />
        </div>
      </div>
    </div>
    <ol class="path border-t border-default lg:col-span-2" :aria-label="texts.how">
      <li v-for="(step, i) in texts.path" :key="step.name" :style="{ '--i': i }">
        <i>{{ i + 1 }}</i><span
          ><b>{{ step.name }}</b
          >{{ step.text }}</span
        >
      </li>
    </ol>
  </div>
</template>

<style scoped>
.say {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 99px;
  text-align: left;
  line-height: 1.35;
  color: var(--ui-text-toned);
  cursor: pointer;
  transition: background 0.25s;
}
.say:hover {
  color: var(--ui-text-highlighted);
}
.say:focus-visible {
  outline: 2px solid var(--ui-primary);
}
.say.on {
  color: var(--ui-text-highlighted);
  font-weight: 570;
  background: var(--ui-bg);
  box-shadow: 0 1px 3px color-mix(in oklab, var(--shade) 40%, transparent);
}
.say.on .iconify {
  color: var(--person);
}
.get {
  display: flex;
  gap: 0.8rem;
  color: var(--ui-text);
}
.get i {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  color: #fff;
  background: var(--ui-color-success-700);
}
.path {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem 1.25rem;
}
.path li {
  position: relative;
  display: flex;
  gap: 0.8rem;
  font-size: 0.875rem;
  color: var(--ui-text-toned);
}
.path b {
  display: block;
  font-size: 1rem;
  color: var(--ui-text-highlighted);
}
.path i {
  display: grid;
  place-items: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  font-style: normal;
  font-weight: 650;
  color: #fff;
  background: var(--ui-color-primary-600);
}
@media (min-width: 1024px) {
  .path {
    grid-template-columns: repeat(4, 1fr);
    padding: 1.75rem 2rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .get {
    animation: come 0.5s calc(var(--i) * 0.12s) cubic-bezier(0.2, 1.2, 0.4, 1) both;
  }
  @keyframes come {
    from {
      opacity: 0;
      transform: translateX(1.5rem);
    }
  }
}
</style>
