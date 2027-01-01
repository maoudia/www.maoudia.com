<script setup lang="ts">
// One real rule of RetroBoard, from its sentence to the working feature. The last step is a small copy of it, to try.
const { t } = useSite()
const { still } = useLook()
const texts = computed(() => t.value.spec)
const at = ref(0)
const LIMIT = 3
const voted = ref<number[]>([])
const refused = ref(false)
const step = computed(() => texts.value.steps[at.value]!)
function vote(i: number) {
  refused.value = false
  if (voted.value.includes(i)) voted.value = voted.value.filter((one) => one !== i)
  else if (voted.value.length < LIMIT) voted.value = [...voted.value, i]
  else if (still()) refused.value = true
  else
    requestAnimationFrame(() => {
      refused.value = true
    })
}
</script>

<template>
  <div class="not-prose pane r-pane my-8 p-5 sm:p-8">
    <h3 class="display text-2xl sm:text-3xl">{{ texts.title }}</h3>
    <ol class="line mt-7" :style="{ '--at': at / (texts.steps.length - 1) }">
      <li v-for="(one, i) in texts.steps" :key="one.name">
        <button
          type="button"
          :aria-current="i === at ? 'step' : undefined"
          :class="[i < at && 'past', i === at && 'on', i % 3 ? 'agent' : 'person']"
          @click="at = i"
        >
          <i><UIcon :name="i < at ? 'i-lucide-check' : one.icon" /></i><b>{{ one.name }}</b
          ><small>{{ one.time }}</small>
        </button>
      </li>
    </ol>
    <div class="mt-8 grid items-center gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
      <div aria-live="polite">
        <p class="display text-xl leading-snug sm:text-2xl">{{ step.text }}</p>
        <UButton
          v-if="at < texts.steps.length - 1"
          :label="texts.next"
          color="neutral"
          size="lg"
          trailing-icon="i-lucide-arrow-right"
          class="mt-6"
          @click="at++"
        />
        <ULink
          v-else
          to="https://github.com/maoudia/RetroBoard/blob/main/openspec/specs/voting/spec.md"
          target="_blank"
          class="mt-6 inline-block font-medium text-primary underline underline-offset-4"
          >{{ texts.source }}</ULink
        >
      </div>
      <div class="stage">
        <div v-if="at === 0" class="paper">
          <p class="font-semibold text-highlighted">{{ texts.rule[0] }}</p>
          <p class="mt-1.5">{{ texts.rule[1] }}</p>
          <p class="mt-5 font-semibold text-highlighted">{{ texts.rule[2] }}</p>
          <p class="mt-1.5">
            <mark>{{ texts.rule[3] }}</mark> {{ texts.rule[4] }}
          </p>
          <p class="mt-1.5">
            <mark class="then">{{ texts.rule[5] }}</mark> {{ texts.rule[6] }}
          </p>
        </div>
        <ul v-else-if="step.list.length" :key="at" class="space-y-3">
          <li v-for="(one, i) in step.list" :key="one" class="work" :style="{ '--i': i }">
            <AgentFace v-if="at === 1" :mood="i * 2" /><UIcon
              v-else
              name="i-lucide-shield-check"
              class="size-5 shrink-0 text-(--agent)"
            /><span class="flex-1">{{ one }}</span
            ><UIcon name="i-lucide-circle-check" class="ok size-5 shrink-0 text-success" />
          </li>
        </ul>
        <div v-else>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="flex items-center gap-2 text-toned">
              {{ texts.vote.left
              }}<span class="flex gap-1.5" role="img" :aria-label="String(LIMIT - voted.length)"
                ><i v-for="i in LIMIT" :key="i" class="ticket" :class="i <= LIMIT - voted.length && 'full'"
              /></span>
            </p>
            <p class="font-semibold text-error" role="alert">
              <template v-if="refused">{{ texts.vote.refused }}</template>
            </p>
          </div>
          <ul class="mt-4 grid grid-cols-2 gap-3" :class="refused && 'shake'">
            <li v-for="(note, i) in texts.vote.notes" :key="note">
              <button
                type="button"
                class="note"
                :class="[`n${i}`, voted.includes(i) && 'mine']"
                :aria-pressed="voted.includes(i)"
                :aria-label="`${voted.includes(i) ? texts.vote.back : texts.vote.add} ${note}`"
                @click="vote(i)"
              >
                {{ note }}<UIcon :name="voted.includes(i) ? 'i-lucide-thumbs-up' : 'i-lucide-plus'" class="size-5" />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.line::before,
.line::after {
  content: '';
  position: absolute;
  top: 1.6rem;
  left: 12.5%;
  height: 3px;
  border-radius: 99px;
  width: 75%;
  background: var(--ui-border-accented);
}
.line::after {
  background: linear-gradient(90deg, var(--person), var(--agent));
  transform-origin: left;
  transform: scaleX(var(--at));
  transition: transform 0.6s cubic-bezier(0.3, 0, 0.2, 1);
}
.line button {
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: center;
  width: 100%;
  line-height: 1.25;
  text-align: center;
  color: var(--ui-text-toned);
  cursor: pointer;
}
.line i {
  display: grid;
  place-items: center;
  width: 3.2rem;
  height: 3.2rem;
  margin-bottom: 0.6rem;
  border-radius: 50%;
  font-size: 1.35rem;
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1.5px var(--ui-border-accented);
  transition:
    scale 0.4s cubic-bezier(0.2, 1.6, 0.4, 1),
    background 0.3s;
}
.line .on i,
.line .past i {
  color: #fff;
  background: #c2410c;
  box-shadow: none;
}
.line .agent.on i,
.line .agent.past i {
  background: #1d4ed8;
}
.line .on i {
  scale: 1.15;
}
.line .on b {
  color: var(--ui-text-highlighted);
}
.line button:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 6px;
  border-radius: var(--r-in);
}
.line small {
  font-size: 0.8125rem;
}
.stage {
  min-height: 15rem;
  display: grid;
  align-items: center;
}
.paper {
  padding: 1.4rem 1.6rem;
  border-radius: var(--r-in);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border);
}
mark {
  padding: 0.1rem 0.6rem;
  border-radius: 99px;
  font-weight: 620;
  color: var(--ui-text-highlighted);
  background: var(--person-soft);
}
.then {
  background: var(--agent-soft);
}
.work {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 1.2rem;
  border-radius: var(--r-in);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border);
}
.ticket {
  width: 1.5rem;
  height: 0.95rem;
  border-radius: 0.3rem;
  box-shadow: inset 0 0 0 2px var(--person);
  transition: background 0.25s;
}
.ticket.full {
  background: var(--person);
}
.note {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.5rem;
  width: 100%;
  min-height: 6rem;
  padding: 0.9rem 1rem;
  text-align: left;
  font-weight: 600;
  line-height: 1.25;
  color: #1f2937;
  border-radius: var(--r-in);
  cursor: pointer;
  transition:
    translate 0.2s,
    box-shadow 0.2s;
  box-shadow: 0 0.6rem 1.2rem -0.8rem #33415590;
}
.note:hover {
  translate: 0 -2px;
}
.note:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 2px;
}
.mine {
  box-shadow: inset 0 0 0 3px #c2410c;
}
.note .iconify {
  flex: none;
}
.n0 {
  background: #fde9a9;
}
.n1 {
  background: #cfe3ff;
}
.n2 {
  background: #ffd9b8;
}
.n3 {
  background: #d3f3d9;
}
@media (max-width: 639px) {
  .line b {
    font-size: 0.75rem;
  }
  .line small {
    display: none;
  }
  .line i {
    width: 2.8rem;
    height: 2.8rem;
  }
  .line::before,
  .line::after {
    top: 1.4rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .work {
    animation: up 0.5s calc(var(--i) * 0.35s) cubic-bezier(0.2, 1, 0.4, 1) both;
  }
  .ok {
    animation: pop 0.4s calc(var(--i) * 0.35s + 0.5s) cubic-bezier(0.2, 1.8, 0.4, 1) both;
  }
  .shake {
    animation: shake 0.35s;
  }
  @keyframes up {
    from {
      opacity: 0;
      transform: translateY(1rem);
    }
  }
  @keyframes pop {
    from {
      scale: 0;
    }
  }
  @keyframes shake {
    25% {
      transform: translateX(-6px);
    }
    75% {
      transform: translateX(6px);
    }
  }
}
</style>
