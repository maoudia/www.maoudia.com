<script setup lang="ts">
// The radar as a board of layered app icons. The closer to daily work, the bigger the icon.
const { lang, t, to } = useSite()
const { still } = useLook()
const texts = computed(() => t.value.radar)
const names = computed(() => radarNames[lang.value])
const quadrant = ref<Quadrant>()
const one = ref(radar[0]!)
const touched = ref(false)
const board = useTemplateRef('board')
useDismiss('.detail, .icons button', touched, () => {
  touched.value = false
})
function lean(event: PointerEvent) {
  const el = board.value!
  const at = el.getBoundingClientRect()
  const quiet = still()
  el.style.setProperty('--x', quiet ? '0' : (((event.clientX - at.x) / at.width) * 2 - 1).toFixed(3))
  el.style.setProperty('--y', quiet ? '0' : ((event.clientY / innerHeight) * 2 - 1).toFixed(3))
}
function show(item: typeof one.value) {
  one.value = item
  touched.value = true
}
function filter(key?: Quadrant) {
  quadrant.value = key
  if (key && one.value.quadrant !== key) one.value = radar.find((item) => item.quadrant === key)!
}
</script>

<template>
  <div ref="board" class="not-prose board" @pointermove.passive="lean">
    <div class="flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div class="flex flex-wrap gap-2" role="group" :aria-label="texts.filter">
        <UButton
          v-for="key in [undefined, ...QUADRANTS]"
          :key="key ?? 'all'"
          :label="key ? names.quadrants[key] : texts.all"
          size="sm"
          color="neutral"
          :variant="quadrant === key ? 'solid' : 'outline'"
          :aria-pressed="quadrant === key"
          @click="filter(key)"
        />
      </div>
    </div>
    <div class="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
      <div class="space-y-6">
        <section v-for="ring in RINGS" :key="ring" class="pane r-pane p-5 sm:p-7" :class="ring">
          <h2 class="display text-2xl">{{ names.rings[ring] }}</h2>
          <p class="mt-0.5 text-sm text-toned">{{ names.ringNotes[ring] }}</p>
          <ul class="icons mt-6">
            <li
              v-for="item in radar.filter((blip) => blip.ring === ring)"
              v-show="!quadrant || item.quadrant === quadrant"
              :key="item.name.en"
            >
              <button type="button" :aria-pressed="one === item" @click="show(item)">
                <AppIcon :blip="item" /><span>{{ item.name[lang] }}</span>
              </button>
            </li>
          </ul>
          <p
            v-if="quadrant && !radar.some((blip) => blip.ring === ring && blip.quadrant === quadrant)"
            class="mt-6 text-sm text-muted"
          >
            {{ texts.none }}
          </p>
        </section>
      </div>
      <aside class="detail" :class="!touched && 'max-lg:hidden'" aria-live="polite">
        <div class="pane pane-thick r-pane relative p-5 sm:p-7">
          <UButton
            icon="i-lucide-x"
            :aria-label="t.show.close"
            color="neutral"
            variant="ghost"
            class="absolute top-3 right-3 lg:hidden"
            @click="touched = false"
          />
          <div class="flex items-center gap-4 pr-10 lg:block lg:pr-0">
            <AppIcon :blip="one" class="big" />
            <div class="lg:mt-6">
              <p class="text-sm text-toned">{{ names.rings[one.ring] }} · {{ names.quadrants[one.quadrant] }}</p>
              <p class="display mt-0.5 text-xl lg:text-2xl">{{ one.name[lang] }}</p>
            </div>
          </div>
          <p class="mt-3 text-toned">{{ one.note[lang] }}</p>
          <p v-if="one.tw || one.to" class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span v-if="one.tw" class="text-toned"
              >{{ names.elsewhere }}{{ lang === 'fr' ? ' :' : ':' }} {{ names.rings[one.tw] }}</span
            ><ULink v-if="one.to" :to="to(one.to)" class="font-medium text-primary underline underline-offset-4">{{
              texts.see
            }}</ULink>
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.board {
  --x: 0;
  --y: 0;
  --size: 4.5rem;
}
.adopt {
  --size: 5.25rem;
}
.assess {
  --size: 3.9rem;
}
.caution {
  --size: 3.5rem;
}
.icons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(max(6.4rem, var(--size) * 1.45), 1fr));
  gap: 1.5rem 0.5rem;
}
button[aria-pressed] {
  cursor: pointer;
}
.icons button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  font-size: 0.8125rem;
  font-weight: 540;
  line-height: 1.2;
  color: var(--ui-text-toned);
  text-wrap: balance;
  transition: translate 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.icons button:hover {
  translate: 0 -4px;
}
.icons button[aria-pressed='true'] {
  color: var(--ui-text-highlighted);
  font-weight: 680;
}
.icons button[aria-pressed='true'] :deep(.app) {
  outline: 3px solid var(--ui-primary);
  outline-offset: 4px;
}
.caution :deep(.app) {
  filter: saturate(0.35);
}
.big {
  --size: 4rem;
}
.detail {
  position: sticky;
  bottom: 5.5rem;
  z-index: 5;
  margin-top: 1.5rem;
}
@media (min-width: 1024px) {
  .detail {
    top: calc(var(--ui-header-height) + 1.5rem);
    bottom: auto;
    align-self: start;
    margin-top: 0;
  }
  .big {
    --size: 7rem;
  }
}
</style>
