<script setup lang="ts">
// The keys of a scene, shown while it takes the whole window. Under a finger, the gesture is written instead.
const props = defineProps<{ keys: [keys: string, does: string][]; touch: string }>()
const { t } = useSite()
const texts = computed(() => t.value.closer.keys)
</script>

<template>
  <div class="play">
    <p class="finger">{{ props.touch }}</p>
    <ul :aria-label="texts.title">
      <li v-for="[names, does] in [...props.keys, ['Esc', texts.leave]]" :key="names">
        <span
          ><kbd v-for="one in names!.split(' ')" :key="one">{{ one }}</kbd></span
        >{{ does }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.play {
  position: absolute;
  z-index: 102;
  left: 50%;
  bottom: 1rem;
  translate: -50% 0;
  width: max-content;
  max-width: calc(100% - 1.5rem);
  padding: 0.55rem 1.1rem;
  border-radius: 1.5rem;
  font-size: 0.875rem;
  font-weight: 550;
  color: var(--ui-text-highlighted);
  background: var(--ui-bg);
  box-shadow: var(--chip-shadow);
  pointer-events: none;
}
ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem 1.4rem;
}
li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}
li span {
  display: flex;
  gap: 0.2rem;
}
kbd {
  display: grid;
  place-items: center;
  min-width: 1.65rem;
  height: 1.65rem;
  padding: 0 0.4rem;
  border-radius: 0.45rem;
  font: 600 0.8125rem var(--font-sans);
  background: var(--ui-bg-muted);
  box-shadow:
    inset 0 0 0 1px var(--ui-border-accented),
    0 2px 0 var(--ui-border-accented);
}
.finger {
  display: none;
  text-align: center;
}
@media (pointer: coarse) {
  .finger {
    display: block;
  }
  ul {
    display: none;
  }
}
</style>
