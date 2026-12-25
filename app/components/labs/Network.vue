<script setup lang="ts">
const { lang } = useSite()
const { still } = useLook()
const d = computed(() => labs[lang.value].chain)
const network = createNetwork(), FROM = 0
const links = network.flatMap((one, i) => one.near.filter((j) => j > i).map((j) => ({ i, j, d: `M${one.x} ${one.y}L${network[j]!.x} ${network[j]!.y}` })))
const off = ref(new Set<number>()), got = ref(new Set<number>()), sent = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function calm() { clearTimeout(timer); got.value = new Set(); sent.value = false }
function toggle(i: number) { if (i === FROM) return; calm(); const next = new Set(off.value); if (!next.delete(i)) next.add(i); off.value = next }
function cut() { calm(); const on = network.map((_, i) => i).filter((i) => i !== FROM && !off.value.has(i)).sort(() => Math.random() - 0.5); off.value = new Set([...off.value, ...on.slice(0, 4)]) }
function reset() { calm(); off.value = new Set() }
function send() {
  calm(); sent.value = true
  const hops = spread(network, FROM, off.value)
  if (still()) { got.value = new Set(hops.flat()); return }
  const hop = (n: number) => { got.value = new Set([...got.value, ...hops[n]!]); if (n + 1 < hops.length) timer = setTimeout(hop, 260, n + 1) }
  hop(0)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div>
    <svg viewBox="0 0 600 340" class="w-full" role="img" :aria-label="d.map">
      <path v-for="one in links" :key="one.d" :d="one.d" class="link" :class="{ off: off.has(one.i) || off.has(one.j), got: got.has(one.i) && got.has(one.j) }" />
      <g v-for="(one, i) in network" :key="i" class="machine" :class="{ off: off.has(i), got: got.has(i), from: i === FROM }" @click="toggle(i)"><circle :cx="one.x" :cy="one.y" r="20" fill="transparent" /><circle :cx="one.x" :cy="one.y" :r="i === FROM ? 13 : 9" class="dot" /></g>
    </svg>
    <div class="mt-4 flex flex-wrap items-center gap-3">
      <UButton :label="d.send" icon="i-lucide-send" color="neutral" size="lg" @click="send" />
      <UButton :label="d.cut" icon="i-lucide-power-off" color="neutral" variant="outline" size="lg" @click="cut" />
      <UButton v-if="off.size" :label="d.reset" color="neutral" variant="ghost" size="lg" @click="reset" />
    </div>
    <p class="mt-4 min-h-6 font-medium text-highlighted" aria-live="polite">{{ sent ? d.reached(got.size, network.length - off.size) : '' }}</p>
  </div>
</template>

<style scoped>
.link { stroke: var(--ui-border-accented); stroke-width: 2; transition: stroke 0.25s, opacity 0.25s; } .link.got { stroke: var(--agent); stroke-width: 3; } .link.off { opacity: 0.15; }
.machine { cursor: pointer; } .machine.from { cursor: default; }
.dot { fill: var(--ui-bg); stroke: var(--ui-text-muted); stroke-width: 2.5; transition: fill 0.25s, r 0.25s, opacity 0.25s; }
.machine:hover .dot { stroke: var(--person); } .got .dot { fill: var(--agent); stroke: var(--agent); r: 11px; }
.off .dot { opacity: 0.35; r: 4px; } .from .dot { fill: var(--person); stroke: var(--person); r: 14px; }
</style>
