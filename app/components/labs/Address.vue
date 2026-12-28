<script setup lang="ts">
// From a messy address to the offers of one home. The networks answer at their own speed: the visitor sees why waiting for all of them is a bad idea.
const { lang } = useSite()
const { still } = useLook()
const texts = computed(() => labs[lang.value].address)
const ICONS: Record<Net, string> = {
  box: 'i-lucide-router',
  fibre: 'i-lucide-cable',
  radio: 'i-lucide-radio-tower',
  satellite: 'i-lucide-satellite-dish',
}
/** The address is read first, then the clock of the networks starts. */
const READ = 1
const SLOW = 1.5
const SIGNS = {
  waiting: { color: 'text-muted', bar: '' },
  yes: { color: 'text-success', bar: 'ok' },
  lost: { color: 'text-error', bar: 'bad' },
  no: { color: 'text-toned', bar: '' },
}
const at = ref(0)
const down = ref(false)
const wait = ref(false)
const time = ref(0)
const home = computed(() => homes[at.value]!)
const clock = computed(() => Math.max(0, time.value - READ))
const first = computed(() => firstOffer(at.value, down.value, wait.value))
const nets = computed(() => networksAt(at.value, down.value, clock.value))
const offers = computed(() => offersOf(nets.value, wait.value))
const speed = (value: number) => (value >= 1000 ? `${value / 1000} Gb/s` : `${value} Mb/s`)
let frame = 0
function play() {
  cancelAnimationFrame(frame)
  if (still()) {
    time.value = READ + CUT
    return
  }
  time.value = 0
  const start = performance.now()
  const move = (now: number) => {
    time.value = Math.min(READ + CUT, (now - start) / 1000 / SLOW)
    if (time.value < READ + CUT) frame = requestAnimationFrame(move)
  }
  frame = requestAnimationFrame(move)
}
watch([at, down, wait], play)
onMounted(play)
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <div>
    <p class="text-sm text-muted">{{ texts.pick }}</p>
    <div class="mt-2 flex flex-wrap gap-2" role="group">
      <UButton
        v-for="(one, i) in homes"
        :key="one.ref"
        :label="one.typed"
        color="neutral"
        :variant="i === at ? 'solid' : 'outline'"
        size="sm"
        class="font-mono"
        :aria-pressed="i === at"
        @click="at = i"
      />
    </div>

    <p class="mt-6 text-sm text-muted">{{ texts.found }}</p>
    <ul :key="`${at}`" class="mt-2 flex flex-wrap gap-2">
      <li
        v-for="(part, i) in home.parts"
        :key="part.kind"
        class="part"
        :class="part.fixed && 'mended'"
        :style="{ '--i': i }"
      >
        <small
          >{{ texts.parts[part.kind] }}<template v-if="part.fixed">, {{ texts.fixed }}</template></small
        ><b>{{ part.value }}</b>
      </li>
    </ul>
    <p class="mt-3 text-sm text-toned">
      {{ texts.ref }} <code class="font-mono text-highlighted">{{ home.ref }}</code> · {{ texts.sure }}
      {{ home.sure }} %
    </p>

    <div class="mt-6 grid gap-6 md:grid-cols-2">
      <div>
        <p class="text-sm text-muted">{{ texts.ask }}</p>
        <ul class="mt-3 space-y-3">
          <li v-for="net in nets" :key="net.id">
            <div class="flex items-center gap-2.5">
              <UIcon :name="ICONS[net.id]" class="size-5 text-(--agent)" /><b class="flex-1 text-highlighted">{{
                texts.nets[net.id]
              }}</b
              ><span class="text-sm" :class="SIGNS[net.state].color">{{
                net.state === 'waiting' ? '…' : texts[net.state]
              }}</span>
            </div>
            <i class="bar"><i :class="SIGNS[net.state].bar" :style="{ transform: `scaleX(${net.filled})` }" /></i>
          </li>
        </ul>
      </div>
      <div class="screen" aria-live="polite">
        <p class="text-sm text-muted">{{ texts.offers }}</p>
        <TransitionGroup v-if="offers.length" tag="ul" name="offer" class="mt-3 space-y-2"
          ><li v-for="net in offers" :key="net.id" class="offer">
            <UIcon :name="ICONS[net.id]" class="size-5" /><b>{{ texts.nets[net.id] }}</b
            ><span>{{ texts.upTo }} {{ speed(net.speed) }}</span>
          </li></TransitionGroup
        >
        <p v-else class="empty">{{ texts.none }}</p>
      </div>
    </div>
    <div class="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
      <USwitch v-model="down" :label="texts.down" /><USwitch v-model="wait" :label="texts.wait" /><UButton
        :label="texts.again"
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="ghost"
        size="sm"
        @click="play"
      />
    </div>
    <p class="mt-4 font-medium" :class="first > 1 ? 'text-error' : 'text-success'">
      {{ texts.first(new Intl.NumberFormat(lang).format(first)) }}.
      <span class="font-normal text-toned">{{ wait ? texts.lesson.wait : texts.lesson.flow }}</span>
    </p>
  </div>
</template>

<style scoped>
.part {
  padding: 0.5rem 1.1rem;
  border-radius: var(--r-in);
  line-height: 1.3;
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
}
.part small {
  display: block;
  font-size: 0.8125rem;
  color: var(--ui-text-toned);
}
.part b {
  color: var(--ui-text-highlighted);
}
.mended {
  box-shadow: inset 0 0 0 2px var(--person);
}
.bar {
  display: block;
  height: 0.4rem;
  margin-top: 0.45rem;
  overflow: hidden;
  border-radius: 99px;
  background: var(--ui-bg-accented);
}
.bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  transform-origin: left;
  background: var(--agent);
}
.bar .ok {
  background: var(--ui-success);
}
.bar .bad {
  background: var(--ui-error);
}
.screen {
  min-height: 13rem;
  padding: 1rem 1.1rem;
  border-radius: var(--r-in);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
}
.offer {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.55rem 0.9rem;
  border-radius: 99px;
  color: var(--ui-text-highlighted);
  background: var(--agent-soft);
}
.offer span {
  margin-left: auto;
  font-size: 0.875rem;
}
.empty {
  display: grid;
  place-items: center;
  min-height: 8rem;
  color: var(--ui-text-muted);
}
@media (prefers-reduced-motion: no-preference) {
  .part {
    animation: up 0.45s calc(var(--i) * 0.18s) cubic-bezier(0.2, 1.3, 0.4, 1) both;
  }
  @keyframes up {
    from {
      opacity: 0;
      transform: translateY(0.8rem);
    }
  }
  .offer-enter-active,
  .offer-move {
    transition:
      transform 0.4s cubic-bezier(0.2, 1.3, 0.4, 1),
      opacity 0.3s;
  }
  .offer-enter-from {
    opacity: 0;
    transform: translateX(-1rem);
  }
}
</style>
