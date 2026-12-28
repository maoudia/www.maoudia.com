<script setup lang="ts">
// A trapped comment, and the three rights that let it work. Take one away, or add a person, and it fails.
const { lang } = useSite()
const texts = computed(() => securityText[lang.value].trap)
const rights = reactive<Record<string, boolean>>({ read: true, trust: true, send: true })
const person = ref(false)
const guard = computed(
  () => (['trust', 'read', 'send'] as const).find((id) => !rights[id]) ?? (person.value ? 'person' : undefined),
)
</script>

<template>
  <div class="not-prose pane r-pane my-8 grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
    <div>
      <p class="font-semibold text-highlighted">{{ texts.title }}</p>
      <blockquote class="well mt-3 rounded-(--r-in) p-4 text-toned">{{ texts.text }}</blockquote>
      <div class="mt-6 flex items-start gap-3.5" aria-live="polite">
        <span class="lock" :class="guard ? 'safe' : 'leak'"
          ><UIcon :name="guard ? 'i-lucide-shield-check' : 'i-lucide-shield-alert'"
        /></span>
        <div>
          <p class="display text-2xl">{{ guard ? texts.safe : texts.leak }}</p>
          <p class="mt-1 text-toned">{{ guard ? texts.safeWhy[guard] : texts.leakWhy }}</p>
        </div>
      </div>
    </div>
    <div>
      <p class="font-semibold text-highlighted">{{ texts.ask }}</p>
      <ul class="mt-4 space-y-4">
        <li v-for="one in texts.rights" :key="one.id">
          <USwitch v-model="rights[one.id]" :label="one.name" size="lg" />
        </li>
        <li class="border-t border-default pt-4">
          <USwitch v-model="person" :label="texts.person" size="lg" color="secondary" />
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.lock {
  display: grid;
  flex: none;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 50%;
  font-size: 1.6rem;
  color: #fff;
  transition: background 0.3s;
}
.leak {
  background: #b91c1c;
}
.safe {
  background: #15803d;
}
</style>
