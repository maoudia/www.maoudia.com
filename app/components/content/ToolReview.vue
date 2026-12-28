<script setup lang="ts">
// Checks pasted MCP tool definitions in the browser. Nothing is sent anywhere.
const { t } = useSite()
const texts = computed(() => t.value.review)
const sample = JSON.stringify(
  [
    {
      name: 'get_order',
      description: 'Get order',
      inputSchema: { type: 'object', properties: { id: { type: 'string' } } },
    },
    {
      name: 'list_orders',
      description: 'List orders',
      inputSchema: { type: 'object', properties: { filter: { type: 'object' } } },
    },
    {
      name: 'update_order',
      description: 'Update an order',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: { id: { type: 'string' }, body: { type: 'object' } } },
    },
  ],
  null,
  2,
)
const input = ref(sample)
const result = shallowRef(reviewTools(sample))
const checked = ref(0)
function check() {
  result.value = reviewTools(input.value)
  checked.value++
}
</script>

<template>
  <div class="not-prose grid pane r-pane overflow-hidden lg:grid-cols-2">
    <form class="flex flex-col border-b border-default p-4 sm:p-6 lg:border-r lg:border-b-0" @submit.prevent="check">
      <label for="tools" class="font-medium text-highlighted">{{ texts.label }}</label>
      <p class="mt-1 text-sm text-muted">{{ texts.hint }}</p>
      <textarea
        id="tools"
        v-model="input"
        spellcheck="false"
        class="mt-4 min-h-72 well flex-1 resize-y rounded-(--r-in) p-3 font-mono text-xs/5 text-default focus-visible:outline-2 focus-visible:outline-primary"
      />
      <UButton
        type="submit"
        :label="texts.check"
        icon="i-lucide-scan-search"
        color="neutral"
        size="lg"
        class="mt-4 self-start"
      />
    </form>
    <div class="p-4 sm:p-6" aria-live="polite">
      <p v-if="!result" class="text-error">{{ texts.invalid }}</p>
      <template v-else>
        <p class="font-medium text-highlighted">{{ texts.sum(result.count, result.tokens, result.findings.length) }}</p>
        <ul :key="checked" class="mt-4 max-h-96 space-y-3 overflow-y-auto" tabindex="0">
          <li
            v-for="(finding, i) in result.findings"
            :key="i"
            class="finding flex gap-3 text-sm"
            :style="{ '--i': Math.min(i, 12) }"
          >
            <UBadge
              :label="finding.fix ? texts.fix : texts.improve"
              :color="finding.fix ? 'error' : 'neutral'"
              variant="subtle"
              class="h-fit shrink-0"
              :class="finding.fix ? 'text-(--ui-color-error-700) dark:text-(--ui-color-error-300)' : 'text-toned'"
            />
            <p class="min-w-0 text-toned wrap-anywhere">
              <code v-if="finding.tool" class="font-mono text-xs text-highlighted">{{ finding.tool }}</code>
              {{ texts.rules[finding.rule](finding.detail ?? '') }}
            </p>
          </li>
        </ul>
        <p class="mt-5 border-t border-default pt-4 text-sm text-muted">{{ texts.limits }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .finding {
    animation: arrive 0.4s calc(var(--i) * 60ms) both;
  }
  @keyframes arrive {
    from {
      opacity: 0;
      transform: translateX(14px);
    }
  }
}
</style>
