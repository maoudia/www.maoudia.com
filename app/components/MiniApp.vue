<script setup lang="ts">
// The three small apps the factory can deliver. They work: the choice made in the specification is in their behaviour.
const props = defineProps<{ id: string; option: number; calm?: boolean }>()
const { lang } = useSite()
const { still } = useLook()
const texts = computed(() => factoryText[lang.value].apps)
const money = (cents: number) =>
  new Intl.NumberFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(
    cents / 100,
  )

const total = ref(50)
const people = ref(3)
const shares = computed(() => shareBill(Math.round((total.value || 0) * 100), people.value, props.option))

const split = computed(() => {
  const { first, each, tip } = shares.value
  if (first !== each) return texts.value.split.first(money(first))
  return tip ? texts.value.split.tip(money(tip)) : texts.value.split.even
})

const on = ref(false)
const inhale = ref(true)
const IN = 4
const OUT = computed(() => (props.option ? 6 : 4))
let timer: ReturnType<typeof setTimeout> | undefined
function breathe() {
  clearTimeout(timer)
  if (!on.value) return
  timer = setTimeout(
    () => {
      inhale.value = !inhale.value
      breathe()
    },
    (inhale.value ? IN : OUT.value) * 1000,
  )
}
const word = computed(() => {
  if (!on.value) return texts.value.breathe.ready
  return inhale.value ? texts.value.breathe.in : texts.value.breathe.out
})
function toggle() {
  on.value = !on.value
  inhale.value = true
  breathe()
}
onBeforeUnmount(() => clearTimeout(timer))

const list = ref(texts.value.pick.names)
const chosen = ref('')
const turning = ref(false)
const names = computed(() =>
  list.value
    .split(',')
    .map((one) => one.trim())
    .filter(Boolean),
)
async function draw() {
  if (!names.value.length) return
  const next = drawName(names.value, chosen.value, props.option)
  if (!still()) {
    turning.value = true
    for (let i = 0; i < 9; i++) {
      chosen.value = names.value[i % names.value.length]!
      await new Promise((done) => setTimeout(done, 55 + i * 12))
    }
    turning.value = false
  }
  chosen.value = next
}
</script>

<template>
  <div class="mini" :class="calm && 'calm'">
    <template v-if="id === 'split'">
      <h4>{{ texts.split.title }}</h4>
      <div class="grid grid-cols-2 gap-3">
        <UFormField :label="texts.split.total"
          ><UInput v-model.number="total" type="number" min="0" max="99999" step="0.01" class="w-full" /></UFormField
        ><UFormField :label="texts.split.people"
          ><UInputNumber v-model="people" :min="1" :max="12" class="w-full"
        /></UFormField>
      </div>
      <p class="big">{{ money(shares.each) }}</p>
      <p class="text-sm">
        {{ split }}
      </p>
    </template>
    <template v-else-if="id === 'breathe'">
      <h4>{{ texts.breathe.title }}</h4>
      <div class="circle">
        <i :class="on && inhale && 'full'" :style="{ transitionDuration: `${on ? (inhale ? IN : OUT) : 0.6}s` }" /><b
          aria-live="polite"
          >{{ word }}</b
        >
      </div>
      <UButton :label="on ? texts.breathe.stop : texts.breathe.start" color="neutral" class="mx-auto" @click="toggle" />
    </template>
    <template v-else>
      <h4>{{ texts.pick.title }}</h4>
      <UFormField :label="texts.pick.who"><UInput v-model="list" class="w-full" /></UFormField>
      <p class="big" :class="turning && 'opacity-50'" aria-live="polite">{{ chosen || '?' }}</p>
      <UButton :label="texts.pick.go" color="neutral" class="mx-auto" :disabled="turning" @click="draw" />
    </template>
  </div>
</template>

<style scoped>
.mini {
  --tone: var(--person);
  display: grid;
  gap: 1rem;
  align-content: start;
  width: 100%;
  max-width: 21rem;
  min-height: 18.5rem;
  padding: 1.25rem 1.4rem 1.4rem;
  border-radius: var(--r);
  text-align: center;
  color: var(--ui-text-toned);
  background:
    linear-gradient(var(--tone), var(--tone)) top / 100% 0.45rem no-repeat,
    var(--ui-bg);
  overflow: hidden;
  box-shadow:
    0 1.4rem 2.6rem -1.4rem #33415599,
    inset 0 0 0 1px var(--ui-border-accented);
}
.calm {
  --tone: var(--agent);
}
h4 {
  padding-top: 0.35rem;
  font-weight: 680;
  font-size: 1.125rem;
  color: var(--ui-text-highlighted);
}
.big {
  font-size: 2.5rem;
  font-weight: 720;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--ui-text-highlighted);
  overflow-wrap: anywhere;
}
.circle {
  position: relative;
  display: grid;
  place-items: center;
  height: 9.5rem;
}
.circle i {
  position: absolute;
  width: 9rem;
  height: 9rem;
  border-radius: 50%;
  scale: 0.5;
  background: color-mix(in oklab, var(--tone) 30%, transparent);
  box-shadow: inset 0 0 0 3px var(--tone);
  transition: scale ease-in-out;
}
.circle .full {
  scale: 1;
}
.circle b {
  position: relative;
  color: var(--ui-text-highlighted);
}
</style>
