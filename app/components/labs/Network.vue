<script setup lang="ts">
// One transaction, for real: the browser makes a key, signs, and checks the signature again. Only the network and the addresses are made up.
const { lang } = useSite()
const { still } = useLook()
const d = computed(() => labs[lang.value].chain)
const ALICE = 'AU12FAKE8vQm4aLiCe'
const BOB = 'AU12FAKE3xRt9bOb'
const AMOUNT = 25
const network = createNetwork()
const hops = spread(network, 0)
const links = network.flatMap((one, i) =>
  one.near.filter((j) => j > i).map((j) => ({ i, j, d: `M${one.x} ${one.y}L${network[j]!.x} ${network[j]!.y}` })),
)
const state = ref<'idle' | 'sent' | 'done' | 'refused'>('idle')
const amount = ref(AMOUNT)
const signature = ref('')
const print = ref('')
const got = ref(new Set<number>())
const chain = ref([
  { height: 1041, print: '9c1e07ab', mine: false },
  { height: 1042, print: '4be2d91f', mine: false },
  { height: 1043, print: 'e07a53c6', mine: false },
])
const number = (value: number) => new Intl.NumberFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB').format(value)
const bytes = (sum: number) => new TextEncoder().encode(`${ALICE}>${BOB}:${sum}`)
const hex = (data: ArrayBuffer) => [...new Uint8Array(data)].map((one) => one.toString(16).padStart(2, '0')).join('')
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
async function send(cheat: boolean) {
  reset()
  const mine = turn
  const box = crypto.subtle
  const algorithm = { name: 'ECDSA', hash: 'SHA-256' }
  const key = await box.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify'])
  const signed = await box.sign(algorithm, key.privateKey, bytes(AMOUNT))
  if (mine !== turn) return
  signature.value = hex(signed)
  print.value = hex(await box.digest('SHA-256', bytes(AMOUNT)))
  state.value = 'sent'
  await wait(1100)
  if (mine !== turn) return
  if (cheat) {
    amount.value = 2500
    print.value = hex(await box.digest('SHA-256', bytes(2500)))
    await wait(900)
  }
  const valid = await box.verify(algorithm, key.publicKey, signed, bytes(amount.value))
  // An honest machine does not pass on what it refuses, so a false transaction dies next to its sender.
  for (const hop of valid ? hops : hops.slice(0, 2)) {
    if (mine !== turn) return
    got.value = new Set([...got.value, ...hop])
    await wait(230)
  }
  if (mine !== turn) return
  if (!valid) {
    state.value = 'refused'
    return
  }
  const last = chain.value.at(-1)!
  chain.value.push({
    height: last.height + 1,
    print: hex(await box.digest('SHA-256', new TextEncoder().encode(last.print + print.value))).slice(0, 8),
    mine: true,
  })
  state.value = 'done'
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
          <dt>{{ d.from }}</dt>
          <dd class="mono">{{ ALICE }}</dd>
        </div>
        <div>
          <dt>{{ d.to }}</dt>
          <dd class="mono">{{ BOB }}</dd>
        </div>
        <div>
          <dt>{{ d.amount }}</dt>
          <dd :key="amount" class="sum display" :class="amount !== AMOUNT && 'false'">
            {{ number(amount) }} <small>{{ d.coins }}</small>
          </dd>
        </div>
        <div>
          <dt>{{ d.print }}</dt>
          <dd class="mono" :class="amount !== AMOUNT && 'text-error'">{{ print ? `${print.slice(0, 22)}…` : '…' }}</dd>
        </div>
        <div>
          <dt>{{ d.signature }}</dt>
          <dd class="mono">{{ signature ? `${signature.slice(0, 22)}…` : d.none }}</dd>
        </div>
      </dl>
      <svg viewBox="0 0 600 340" class="w-full" role="img" :aria-label="d.map" :class="amount !== AMOUNT && 'cheat'">
        <path
          v-for="one in links"
          :key="one.d"
          :d="one.d"
          class="link"
          :class="got.has(one.i) && got.has(one.j) && 'got'"
        />
        <g v-for="(one, i) in network" :key="i" :class="got.has(i) && 'got'">
          <circle :cx="one.x" :cy="one.y" :r="i ? 11 : 15" class="dot" />
          <path
            v-if="got.has(i)"
            :d="
              amount === AMOUNT
                ? `M${one.x - 4.5} ${one.y}l3.2 3.4 5.8-6.6`
                : `M${one.x - 3.6} ${one.y - 3.6}l7.2 7.2m0-7.2l-7.2 7.2`
            "
            class="mark"
          />
        </g>
      </svg>
    </div>

    <p
      class="mt-4 flex min-h-12 items-center gap-2 font-medium sm:min-h-7"
      :class="state === 'done' ? 'text-success' : state === 'refused' ? 'text-error' : 'text-toned'"
      aria-live="polite"
    >
      <UIcon
        :name="
          state === 'done' ? 'i-lucide-circle-check' : state === 'refused' ? 'i-lucide-circle-x' : 'i-lucide-key-round'
        "
        class="size-5 shrink-0"
      />{{
        state === 'done' ? `${d.ok(network.length)}. ${d.bob}.` : state === 'refused' ? `${d.bad}. ${d.kept}.` : d.wait
      }}
    </p>

    <TransitionGroup tag="ol" name="block" class="chain">
      <li v-for="one in chain" :key="one.height" class="block-one" :class="one.mine && 'mine'">
        <span>{{ d.block }} {{ number(one.height) }}</span
        ><b class="mono">{{ one.print }}</b
        ><small>{{ one.mine ? d.added : '·' }}</small>
      </li>
    </TransitionGroup>

    <div class="mt-5 flex flex-wrap items-center gap-3">
      <UButton :label="d.sign" icon="i-lucide-send" color="neutral" size="lg" @click="send(false)" />
      <UButton
        :label="d.cheat"
        icon="i-lucide-venetian-mask"
        color="error"
        variant="outline"
        size="lg"
        class="pane"
        @click="send(true)"
      />
      <UButton
        v-if="state === 'done' || state === 'refused'"
        :label="d.again"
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
.link {
  stroke: var(--ui-border-accented);
  stroke-width: 2;
  transition: stroke 0.3s;
}
.link.got {
  stroke: var(--ui-success);
  stroke-width: 3;
}
.dot {
  fill: var(--ui-bg);
  stroke: var(--ui-text-muted);
  stroke-width: 2.5;
  transition:
    fill 0.3s,
    stroke 0.3s;
}
.got .dot {
  fill: var(--ui-color-success-700);
  stroke: var(--ui-color-success-700);
}
.cheat .link.got {
  stroke: var(--ui-error);
}
.cheat .got .dot {
  fill: var(--ui-color-error-600);
  stroke: var(--ui-color-error-600);
}
.mark {
  fill: none;
  stroke: #fff;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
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
