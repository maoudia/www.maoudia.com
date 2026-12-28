<script setup lang="ts">
// The neurons as buttons over the drawing. The scene moves each one to its place.
defineProps<{
  neurons: Neuron[]
  roles: MindRole[]
  lit: Set<number>
  /** Close enough to read every name. */ named: boolean
}>()
const emit = defineEmits<{ pick: [i: number] }>()
const labels = useTemplateRef<HTMLElement[]>('labels')
defineExpose({ labels })
</script>

<template>
  <div>
    <button
      v-for="(neuron, i) in neurons"
      :key="neuron.kind + neuron.name + i"
      ref="labels"
      type="button"
      tabindex="-1"
      class="neuron"
      :class="[neuron.kind, neuron.lobe, lit.has(i) && 'lit', lit.size && !lit.has(i) && 'dim', named && 'named']"
      @click="emit('pick', i)"
    >
      <template v-if="neuron.kind === 'role'"
        ><b>{{ neuron.name }}</b
        ><small>{{ firmOf(roles[i]!) }} · {{ yearsOf(roles[i]!) }}</small></template
      >
      <template v-else
        ><img v-if="neuronLogo(neuron)" :src="neuronLogo(neuron)" alt="" width="56" height="56" draggable="false" /><b
          v-else-if="neuron.kind === 'strength'"
          class="tile"
          ><UIcon :name="lobeIcons[neuron.lobe]" /></b
        ><i v-else /><span class="name">{{ neuron.name }}</span></template
      >
    </button>
  </div>
</template>

<style scoped>
button {
  cursor: pointer;
}
button:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
.neuron {
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  justify-items: center;
  opacity: var(--near, 0);
  will-change: transform;
  transition: opacity 0.4s;
}
.name {
  position: absolute;
  top: 100%;
  margin-top: 0.2rem;
  padding: 0.05rem 0.4rem;
  border-radius: 99px;
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
  color: var(--ink);
  background: color-mix(in oklab, var(--ui-bg) 86%, transparent);
  opacity: 0;
  transition: opacity 0.25s;
  pointer-events: none;
}
.neuron img,
.tile {
  width: 2.3rem;
  height: 2.3rem;
}
.tile {
  display: grid;
  place-items: center;
  border-radius: var(--tile-r);
  font-size: 1.3rem;
  color: #fff;
  background: linear-gradient(
    170deg,
    color-mix(in oklab, var(--person) 70%, white),
    color-mix(in oklab, var(--person) 85%, black) 85%
  );
  box-shadow:
    inset 0 1.5px 0 #ffffff90,
    inset 0 0 0 1px #ffffff38;
}
.agents .tile {
  background: linear-gradient(
    170deg,
    color-mix(in oklab, var(--agent) 70%, white),
    color-mix(in oklab, var(--agent) 80%, black) 85%
  );
}
.code .tile,
.data .tile,
.platform .tile {
  background: linear-gradient(170deg, #64789c, #26344f 85%);
}
.neuron i {
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 99px;
  background: radial-gradient(circle at 35% 30%, #fff, var(--person) 55%);
  box-shadow: 0 0 0.9rem var(--person);
}
.neuron.agents i {
  background: radial-gradient(circle at 35% 30%, #fff, var(--agent) 55%);
  box-shadow: 0 0 0.9rem var(--agent);
}
.neuron.skill:not(.agents) i {
  background: radial-gradient(circle at 35% 30%, #fff, #a9b9dc 60%);
  box-shadow: 0 0 0.7rem #a9b9dc;
}
.neuron.dim {
  opacity: calc(var(--near) * 0.1);
}
.neuron.role.dim {
  opacity: 0;
  pointer-events: none;
}
.neuron.lit {
  opacity: 1;
  z-index: 101 !important;
}
.neuron.lit img,
.lit .tile {
  width: 3.25rem;
  height: 3.25rem;
}
.neuron.lit img {
  filter: drop-shadow(0 0 0.7rem color-mix(in oklab, var(--agent) 55%, transparent));
}
.lit .tile {
  font-size: 1.8rem;
}
.neuron.lit .name,
.neuron.named:not(.dim) .name,
.neuron:hover .name {
  opacity: 1;
}
.role {
  padding: 0.45rem 0.85rem;
  border-radius: 99px;
  text-align: center;
  line-height: 1.2;
  color: var(--ink);
  background: var(--plate);
  box-shadow:
    inset 0 0 0 1px var(--rule),
    inset 0 1px 0 var(--lit),
    0 0 1.6rem color-mix(in oklab, var(--person) 32%, transparent);
}
.role b {
  font-size: 0.875rem;
  max-width: 12rem;
}
.role small {
  font-size: 0.75rem;
  color: var(--soft);
  white-space: nowrap;
}
.role.lit {
  background: linear-gradient(160deg, color-mix(in oklab, var(--person) 65%, white), var(--person));
  color: #1a0a00;
  box-shadow:
    inset 0 1px 0 #ffffffb0,
    0 0 2.4rem color-mix(in oklab, var(--person) 65%, transparent);
}
.role.lit small {
  color: #331400;
}
@media (max-width: 1023px) {
  .role b {
    font-size: 0.75rem;
    max-width: 7.5rem;
  }
  .role small {
    display: none;
  }
  .neuron.lit img,
  .lit .tile {
    width: 2.4rem;
    height: 2.4rem;
  }
  .lit .tile {
    font-size: 1.35rem;
  }
  .name {
    font-size: 0.6875rem;
    width: max-content;
    max-width: 6.6rem;
    white-space: normal;
    text-align: center;
    line-height: 1.2;
  }
  .many .neuron:not(.named) .name {
    display: none;
  }
  .neuron.role:not(.lit) {
    opacity: 0 !important;
  }
}
</style>
