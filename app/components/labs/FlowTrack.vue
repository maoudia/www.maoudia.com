<script setup lang="ts">
// The road of one message: it starts at its sender, then slides to its receiver.
const props = defineProps<{ actors: Story['actors']; message: Step; trip: string; arrived: boolean }>()
const from = computed(() => props.message[0])
const to = computed(() => props.message[1])
const tone = computed(() => props.message[4])
const x = (actor: number) => `${((actor + 0.5) / props.actors.length) * 100}%`
</script>

<template>
  <div class="track" aria-hidden="true">
    <span
      v-for="(actor, i) in actors"
      :key="actor.name"
      class="actor"
      :class="(from === i || to === i) && 'on'"
      :style="{ left: x(i) }"
      ><i><UIcon :name="actor.icon" /></i>{{ actor.name }}</span
    >
    <span :key="trip" class="parcel" :class="[tone, arrived && 'go']" :style="{ left: x(arrived ? to : from) }"
      ><UIcon :name="toneIcon(tone)"
    /></span>
  </div>
</template>

<style scoped>
.track {
  position: relative;
  height: 7.4rem;
  margin-top: 1.5rem;
}
.track::before {
  content: '';
  position: absolute;
  top: 1.7rem;
  left: 8%;
  right: 8%;
  border-top: 2px dashed var(--ui-border-accented);
}
.actor {
  position: absolute;
  top: 0;
  display: grid;
  justify-items: center;
  gap: 0.45rem;
  width: 6.5rem;
  translate: -50% 0;
  text-align: center;
  font-size: 0.8125rem;
  line-height: 1.2;
  font-weight: 570;
  color: var(--ui-text-toned);
}
.actor i {
  display: grid;
  place-items: center;
  width: 3.4rem;
  height: 3.4rem;
  border-radius: var(--tile-r);
  font-size: 1.5rem;
  color: var(--ui-text-toned);
  background: var(--ui-bg);
  box-shadow: inset 0 0 0 1px var(--ui-border-accented);
  transition:
    box-shadow 0.4s,
    color 0.4s;
}
.actor.on {
  color: var(--ui-text-highlighted);
}
.actor.on i {
  color: var(--ui-primary);
  box-shadow:
    inset 0 0 0 2px var(--agent),
    0 0.6rem 1.4rem -0.8rem var(--agent);
}
.parcel {
  position: absolute;
  z-index: 1;
  top: 1.7rem;
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  translate: -50% -50%;
  border-radius: 50%;
  color: #fff;
  background: var(--ui-color-primary-600);
  box-shadow:
    0 0 0 4px color-mix(in oklab, var(--ui-bg) 70%, transparent),
    0 0.5rem 1rem -0.3rem #0006;
}
.parcel.go {
  transition:
    left 1.1s cubic-bezier(0.5, 0, 0.2, 1),
    opacity 0.4s 1.9s;
}
.parcel.ok {
  background: var(--ui-color-success-700);
}
.parcel.bad {
  background: var(--ui-color-error-600);
}
@media (max-width: 639px) {
  .actor {
    width: 4.2rem;
    font-size: 0.6875rem;
  }
  .actor i {
    width: 2.8rem;
    height: 2.8rem;
    font-size: 1.2rem;
  }
  .track::before,
  .parcel {
    top: 1.4rem;
  }
  .parcel {
    width: 1.7rem;
    height: 1.7rem;
  }
  .track {
    height: 6rem;
  }
}
</style>
