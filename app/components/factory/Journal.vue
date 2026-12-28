<script setup lang="ts">
// Who said what while the line works. Only the last sentences stay.
const props = defineProps<{ log: { who: 'person' | 'agent' | 'check'; text: string; bad?: boolean }[] }>()
const { lang } = useSite()
const texts = computed(() => factoryText[lang.value])
const ICONS = { person: 'i-lucide-user-round', agent: 'i-lucide-bot', check: 'i-lucide-shield-check' }
const last = computed(() => props.log.slice(-5))
</script>

<template>
  <ol class="w-full space-y-2.5" :aria-label="texts.journal" aria-live="polite">
    <li v-for="(one, i) in last" :key="log.length - last.length + i" class="said" :class="[one.who, one.bad && 'bad']">
      <AgentFace v-if="one.who === 'agent' && !one.bad" /><UIcon
        v-else
        :name="one.bad ? 'i-lucide-circle-x' : ICONS[one.who]"
        class="mt-0.5 size-5 shrink-0"
      />{{ one.text }}
    </li>
  </ol>
</template>

<style scoped>
.said {
  display: flex;
  gap: 0.7rem;
  padding: 0.7rem 1rem;
  border-radius: var(--r-in);
  line-height: 1.4;
  color: var(--ui-text-highlighted);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border);
}
.person .iconify {
  color: var(--person);
}
.agent .iconify {
  color: var(--agent);
}
.check .iconify {
  color: var(--ui-success);
}
.bad .iconify {
  color: var(--ui-error);
}
@media (prefers-reduced-motion: no-preference) {
  .said {
    animation: up 0.4s cubic-bezier(0.2, 1.2, 0.4, 1);
  }
  @keyframes up {
    from {
      opacity: 0;
      transform: translateY(0.8rem);
    }
  }
}
</style>
