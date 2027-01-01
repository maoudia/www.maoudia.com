<script setup lang="ts">
// A job description against the published career. The same comparison as the match_role tool, in the browser.
import type { Match } from '#shared/domain/match'

const { t, lang, to } = useSite()
const { data: pages } = await useRoles()
const texts = computed(() => t.value.match)
const roles = computed(() =>
  (pages.value ?? []).map((role) => ({
    ...role,
    end: role.end ?? undefined,
    lang: lang.value,
    url: `${to('experience/')}#${roleId(role.path)}`,
  })),
)
const input = ref(texts.value.sample)
/** The form is on screen before it works. What is typed in between is kept, and the button waits. */
const early = import.meta.client ? document.querySelector<HTMLTextAreaElement>('#job')?.value : undefined
const works = ref(false)
onMounted(() => {
  if (early) input.value = early
  works.value = true
})
const result = shallowRef(matchRole(input.value, roles.value))
const checked = ref(0)
const asked = ref(input.value)
const composePage = useComposePage()
/** A whole description is too long for a page: the names it holds say enough. */
const need = computed(() => {
  const { found, listed, missing } = result.value
  if (asked.value.length <= 600) return asked.value
  return [...found.map(({ skill }) => skill), ...listed.map(({ skill }) => skill), ...missing].join(', ')
})
const age = (match: Match) => new Date().getFullYear() - match.since + 1
const most = computed(() => Math.max(1, ...result.value.found.map((match) => age(match))))
const empty = computed(() => !result.value.found.length && !result.value.listed.length && !result.value.missing.length)
function check() {
  asked.value = input.value
  result.value = matchRole(input.value, roles.value)
  checked.value++
}
</script>

<template>
  <div class="not-prose pane r-pane grid overflow-hidden lg:grid-cols-[1fr_1.25fr]">
    <form class="flex flex-col p-5 sm:p-7" @submit.prevent="check">
      <label for="job" class="font-semibold text-highlighted">{{ texts.label }}</label>
      <p class="mt-1 text-sm text-muted">{{ texts.hint }}</p>
      <textarea
        id="job"
        v-model="input"
        maxlength="20000"
        class="well mt-4 min-h-56 flex-1 resize-y rounded-(--r-in) p-4 text-sm/6 text-default focus-visible:outline-2 focus-visible:outline-primary"
      />
      <UButton
        type="submit"
        :label="texts.check"
        :disabled="!works"
        icon="i-lucide-scan-search"
        color="neutral"
        size="lg"
        class="mt-4 self-start"
      />
    </form>
    <div class="p-5 sm:p-7" aria-live="polite">
      <p v-if="empty" class="text-toned">{{ texts.empty }}</p>
      <div v-else :key="checked" class="space-y-6">
        <div v-if="result.found.length">
          <h3 class="text-sm font-semibold text-highlighted">{{ texts.found }}</h3>
          <ul class="mt-3 space-y-2.5">
            <li
              v-for="(match, i) in result.found"
              :key="match.skill"
              class="bar grid grid-cols-[7.5rem_1fr_5.5rem] sm:grid-cols-[8.5rem_1fr_5.5rem] items-center gap-3 text-sm"
              :style="{ '--i': i }"
            >
              <ULink
                :to="match.url"
                class="truncate font-medium text-highlighted underline-offset-4 hover:underline"
                :data-hint="match.roles.join('\n')"
                >{{ match.skill }}</ULink
              >
              <span class="well h-3 rounded-full"
                ><i class="block h-full rounded-full bg-(--person)" :style="{ width: `${(100 * age(match)) / most}%` }"
              /></span>
              <span class="text-right whitespace-nowrap tabular-nums text-toned">{{ texts.since(match.since) }}</span>
            </li>
          </ul>
        </div>
        <div v-if="result.listed.length">
          <h3 class="text-sm font-semibold text-highlighted">{{ texts.listed }}</h3>
          <p class="mt-1.5 text-sm text-toned">
            <template v-for="(item, i) in result.listed" :key="item.skill"
              ><ULink
                :to="item.url.startsWith('/blog') ? item.url : to(item.url.slice(1))"
                class="underline underline-offset-4"
                >{{ item.skill }}</ULink
              >{{ i < result.listed.length - 1 ? ', ' : '' }}</template
            >
          </p>
        </div>
        <div v-if="result.missing.length">
          <h3 class="text-sm font-semibold text-highlighted">{{ texts.missing }}</h3>
          <p class="mt-1.5 text-sm text-toned">{{ result.missing.join(', ') }}</p>
        </div>
        <UButton
          :label="texts.page"
          icon="i-lucide-wand-sparkles"
          color="neutral"
          variant="outline"
          @click="composePage(need)"
        />
        <p class="border-t border-default pt-4 text-sm text-muted">{{ texts.limits }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .bar i {
    animation: fill 0.8s calc(var(--i) * 55ms) cubic-bezier(0.2, 0.8, 0.2, 1) both;
    transform-origin: left;
  }
  @keyframes fill {
    from {
      transform: scaleX(0);
    }
  }
}
</style>
