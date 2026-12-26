<script setup lang="ts">
// The product cycle as a wheel of human qualities. First what a team does, then what agents add to it.
const { t, to } = useSite()
const { still } = useLook()
const d = computed(() => t.value.strengths)
const at = ref(0), agents = ref(true), playing = ref(false), one = computed(() => d.value.list[at.value]!)
const box = useTemplateRef('box')
const place = (i: number) => { const angle = (i / d.value.list.length - 0.25) * 2 * Math.PI; return { left: `${50 + 42 * Math.cos(angle)}%`, top: `${50 + 42 * Math.sin(angle)}%` } }
let timer: ReturnType<typeof setInterval> | undefined, watcher: IntersectionObserver | undefined
function run(on: boolean) { clearInterval(timer); playing.value = on; if (on) timer = setInterval(() => { at.value = (at.value + 1) % d.value.list.length }, 4500) }
function pick(i: number) { watcher?.disconnect(); run(false); at.value = i }
/** It turns by itself once, when it comes into view, until somebody takes over. */
onMounted(() => { if (still()) return; watcher = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) { run(true); watcher!.disconnect() } }, { threshold: 0.4 }); watcher.observe(box.value!) })
onBeforeUnmount(() => { clearInterval(timer); watcher?.disconnect() })
</script>

<template>
  <section>
    <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div><h2 class="display max-w-3xl text-4xl sm:text-5xl">{{ d.title }}</h2><p class="mt-5 max-w-2xl text-lg text-toned">{{ d.text }}</p></div>
      <div class="seg" role="group" :aria-label="d.cycle"><UButton v-for="ai in [false, true]" :key="String(ai)" :label="ai ? d.now : d.before" color="neutral" :variant="agents === ai ? 'solid' : 'ghost'" :aria-pressed="agents === ai" @click="agents = ai"><template #leading><AgentFace v-if="ai" /><UIcon v-else name="i-lucide-users-round" class="size-5" /></template></UButton></div>
    </div>
    <div ref="box" class="pane r-pane mt-10 grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[27rem_minmax(0,1fr)] lg:gap-14">
      <div class="wheel" role="group" :aria-label="d.cycle" :class="agents && 'ai'">
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="rail" /><circle cx="50" cy="50" r="42" class="done" pathLength="100" :style="{ strokeDashoffset: 100 - (at + 0.001) / d.list.length * 100 }" /></svg>
        <button v-for="(item, i) in d.list" :key="item.step" type="button" class="stage" :class="[i === at && 'on', i < at && 'past']" :style="place(i)" :aria-label="`${item.step}, ${item.name}`" :aria-pressed="i === at" @click="pick(i)"><UIcon :name="item.icon" /></button>
        <div class="hub"><p class="text-sm text-muted">{{ at + 1 }} / {{ d.list.length }}</p><p :key="at" class="display step text-2xl leading-tight sm:text-3xl">{{ one.step }}</p>
          <UButton :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'" :aria-label="playing ? d.pause : d.play" color="neutral" variant="ghost" size="sm" class="mt-1" @click="run(!playing)" /></div>
      </div>
      <div class="lg:min-h-96" :aria-live="playing ? 'off' : 'polite'">
        <div :key="at" class="told">
          <h3 class="display text-3xl sm:text-4xl">{{ one.name }}</h3>
          <dl class="mt-6 space-y-5">
            <div class="line person"><dt><UIcon name="i-lucide-users-round" />{{ d.person }}</dt><dd>{{ one.text }}</dd></div>
            <div v-if="agents" class="line agent"><dt><AgentFace />{{ d.agent }}</dt><dd>{{ one.agent }}</dd></div>
            <div v-if="agents" class="line gain"><dt><UIcon name="i-lucide-trending-up" />{{ d.gain }}</dt><dd class="font-semibold text-highlighted">{{ one.gain }}</dd></div>
          </dl>
          <ULink :to="one.to.startsWith('https') ? one.to : to(one.to)" class="mt-6 inline-block font-medium text-primary underline underline-offset-4">{{ one.proof }}</ULink>
        </div>
      </div>
    </div>
    <TeamShapes class="mt-14" />
  </section>
</template>

<style scoped>
.wheel { position: relative; width: 100%; max-width: 27rem; margin-inline: auto; aspect-ratio: 1; --turn: var(--person); } .wheel.ai { --turn: var(--agent); }
svg { position: absolute; inset: 0; rotate: -90deg; } circle { fill: none; stroke-width: 1.2; } .rail { stroke: color-mix(in oklab, var(--ui-text-muted) 30%, transparent); } .done { stroke: var(--turn); stroke-width: 1.8; stroke-linecap: round; stroke-dasharray: 100 200; transition: stroke-dashoffset 0.7s cubic-bezier(0.3, 0, 0.2, 1), stroke 0.4s; }
.stage { position: absolute; display: grid; place-items: center; width: 3.5rem; height: 3.5rem; translate: -50% -50%; border-radius: 50%; font-size: 1.4rem; color: var(--ui-text-toned); background: var(--ui-bg); box-shadow: 0 0.6rem 1.2rem -0.7rem #33415580, inset 0 0 0 1px var(--ui-border-accented); cursor: pointer; transition: scale 0.45s cubic-bezier(0.2, 1.6, 0.4, 1), background 0.4s, color 0.4s; }
.stage:hover { scale: 1.1; } .stage.past { box-shadow: inset 0 0 0 2px var(--turn); } .stage.on { scale: 1.28; color: #fff; background: var(--key-fill); box-shadow: var(--key-shadow) !important; color: var(--key-text) !important; } .stage:focus-visible { outline: 3px solid var(--ui-primary); outline-offset: 3px; }
.hub { position: absolute; inset: 24%; display: grid; place-content: center; justify-items: center; text-align: center; }
.line dt { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: var(--ui-text-toned); } .line dd { margin-top: 0.3rem; font-size: 1.0625rem; color: var(--ui-text); }
.person dt .iconify { color: var(--person); } .agent dt .iconify { color: var(--agent); } .gain dt .iconify { color: var(--ui-success); }
@media (prefers-reduced-motion: no-preference) { .step { animation: up 0.45s cubic-bezier(0.2, 1.3, 0.4, 1); } .told .line { animation: up 0.5s cubic-bezier(0.2, 1, 0.4, 1) both; } .told .line:nth-child(2) { animation-delay: 0.1s; } .told .line:nth-child(3) { animation-delay: 0.2s; } @keyframes up { from { opacity: 0; transform: translateY(0.8rem); } } }
</style>
