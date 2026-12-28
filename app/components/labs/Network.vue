<script setup lang="ts">
// One transaction, for real: the browser makes a key, signs, and checks the signature again. Only the network and the addresses are made up.
const { lang } = useSite()
const { still } = useLook()
const texts = computed(() => labs[lang.value].chain)
const AMOUNT = 25
const CHEAT = 2500
const network = createNetwork()
const hops = spread(network, 0)
const state = ref<'idle' | 'sent' | 'done' | 'refused'>('idle')
const amount = ref(AMOUNT)
const cheated = computed(() => amount.value !== AMOUNT)
const signature = ref('')
const print = ref('')
const got = ref(new Set<number>())
const chain = ref([
  { height: 1041, print: '9c1e07ab', mine: false },
  { height: 1042, print: '4be2d91f', mine: false },
  { height: 1043, print: 'e07a53c6', mine: false },
])
const number = (value: number) => new Intl.NumberFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB').format(value)
const sign = computed(() => {
  if (state.value === 'done')
    return {
      color: 'text-success',
      icon: 'i-lucide-circle-check',
      text: `${texts.value.ok(network.length)}. ${texts.value.bob}.`,
    }
  if (state.value === 'refused')
    return { color: 'text-error', icon: 'i-lucide-circle-x', text: `${texts.value.bad}. ${texts.value.kept}.` }
  return { color: 'text-toned', icon: 'i-lucide-key-round', text: texts.value.wait }
})
const wait = (ms: number) => new Promise((done) => setTimeout(done, still() ? 0 : ms))
let turn = 0
function reset() {
  turn++
  state.value = 'idle'
  amount.value = AMOUNT
  signature.value = ''
  print.value = ''
  got.value = new Set()
  chain.value = chain.value.filter((one) => !one.mine)
}
/** The news goes from machine to machine, until somebody starts again. */
async function tell(reached: number[][], mine: number) {
  for (const hop of reached) {
    if (mine !== turn) return
    got.value = new Set([...got.value, ...hop])
    await wait(230)
  }
}
async function addBlock() {
  const last = chain.value.at(-1)!
  chain.value.push({ height: last.height + 1, print: await nextBlockPrint(last.print, print.value), mine: true })
}
async function send(cheat: boolean) {
  reset()
  const mine = turn
  const { signature: signed, isValidFor } = await signTransfer(AMOUNT)
  if (mine !== turn) return
  signature.value = signed
  print.value = await transferPrint(AMOUNT)
  state.value = 'sent'
  await wait(1100)
  if (mine !== turn) return
  if (cheat) {
    amount.value = CHEAT
    print.value = await transferPrint(CHEAT)
    await wait(900)
  }
  const valid = await isValidFor(amount.value)
  // An honest machine does not pass on what it refuses, so a false transaction dies next to its sender.
  await tell(valid ? hops : hops.slice(0, 2), mine)
  if (mine !== turn) return
  if (valid) await addBlock()
  state.value = valid ? 'done' : 'refused'
}
onBeforeUnmount(() => {
  turn++
})
</script>

<template>
  <div>
    <div class="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <dl class="ticket well" :class="state">
        <div>
          <dt>{{ texts.from }}</dt>
          <dd class="mono">{{ ALICE }}</dd>
        </div>
        <div>
          <dt>{{ texts.to }}</dt>
          <dd class="mono">{{ BOB }}</dd>
        </div>
        <div>
          <dt>{{ texts.amount }}</dt>
          <dd :key="amount" class="sum display" :class="cheated && 'false'">
            {{ number(amount) }} <small>{{ texts.coins }}</small>
          </dd>
        </div>
        <div>
          <dt>{{ texts.print }}</dt>
          <dd class="mono" :class="cheated && 'text-error'">{{ print ? `${print.slice(0, 22)}…` : '…' }}</dd>
        </div>
        <div>
          <dt>{{ texts.signature }}</dt>
          <dd class="mono">{{ signature ? `${signature.slice(0, 22)}…` : texts.none }}</dd>
        </div>
      </dl>
      <LabsNetworkMap :network="network" :reached="got" :cheated="cheated" />
    </div>

    <p class="mt-4 flex min-h-12 items-center gap-2 font-medium sm:min-h-7" :class="sign.color" aria-live="polite">
      <UIcon :name="sign.icon" class="size-5 shrink-0" />{{ sign.text }}
    </p>

    <TransitionGroup tag="ol" name="block" class="chain">
      <li v-for="one in chain" :key="one.height" class="block-one" :class="one.mine && 'mine'">
        <span>{{ texts.block }} {{ number(one.height) }}</span
        ><b class="mono">{{ one.print }}</b
        ><small>{{ one.mine ? texts.added : '·' }}</small>
      </li>
    </TransitionGroup>

    <div class="mt-5 flex flex-wrap items-center gap-3">
      <UButton :label="texts.sign" icon="i-lucide-send" color="neutral" size="lg" @click="send(false)" />
      <UButton
        :label="texts.cheat"
        icon="i-lucide-venetian-mask"
        color="error"
        variant="outline"
        size="lg"
        class="pane"
        @click="send(true)"
      />
      <UButton
        v-if="state === 'done' || state === 'refused'"
        :label="texts.again"
        color="neutral"
        variant="ghost"
        size="lg"
        @click="reset"
      />
    </div>
  </div>
</template>

<style scoped>
.mono {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  overflow-wrap: anywhere;
}
.ticket {
  display: grid;
  align-content: start;
  gap: 0.7rem;
  padding: 1.1rem 1.25rem;
  border-radius: var(--r-in);
  transition: background 0.4s;
}
.ticket.done {
  background: color-mix(in oklab, var(--ui-color-success-500) 16%, var(--ui-bg));
}
.ticket.refused {
  background: color-mix(in oklab, var(--ui-color-error-500) 14%, var(--ui-bg));
}
dt {
  font-size: 0.8125rem;
  color: var(--ui-text-toned);
}
dd {
  color: var(--ui-text-highlighted);
}
.sum {
  font-size: 1.7rem;
  animation: pop 0.5s cubic-bezier(0.2, 1.8, 0.4, 1);
}
.sum small {
  font-size: 0.9rem;
  letter-spacing: 0;
}
.false {
  color: var(--ui-error);
}
@keyframes pop {
  from {
    scale: 0.7;
  }
}
.chain {
  display: flex;
  gap: 1.6rem;
  margin-top: 1rem;
  overflow-x: auto;
  padding: 2px 2px 0.4rem;
}
.block-one {
  position: relative;
  flex: 0 0 8.6rem;
  display: grid;
  padding: 0.6rem 0.9rem;
  border-radius: var(--r-in);
  font-size: 0.8125rem;
  color: var(--ui-text-toned);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
}
.block-one:not(:first-child)::before {
  content: '';
  position: absolute;
  right: 100%;
  top: 50%;
  width: 1.6rem;
  border-top: 3px solid var(--ui-border-accented);
}
.mine {
  box-shadow: inset 0 0 0 2px var(--ui-success);
}
.mine::before {
  border-color: var(--ui-success) !important;
}
.mine small {
  color: var(--ui-success);
  font-weight: 620;
}
.block-one b {
  color: var(--ui-text-highlighted);
}
.block-enter-active {
  transition: all 0.6s cubic-bezier(0.2, 1.5, 0.4, 1);
}
.block-enter-from {
  opacity: 0;
  transform: translateX(3rem) scale(0.8);
}
@media (prefers-reduced-motion: reduce) {
  .sum {
    animation: none;
  }
}
</style>
