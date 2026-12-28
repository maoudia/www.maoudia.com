<script setup lang="ts">
/** A layered app icon: the tile, then the logo in front. They part with --x and --y, set by the parent. */
const props = defineProps<{ blip: Pick<Blip, 'name' | 'icon' | 'ai'> }>()
const logo = computed(() => (props.blip.icon ? undefined : logoOf(props.blip.name.en)))
</script>

<template>
  <span class="app" :class="[blip.ai ? 'agent' : 'person', logo && 'real']" aria-hidden="true">
    <span v-if="logo" class="cut"><img :src="logo" alt="" width="96" height="96" loading="lazy" /></span>
    <UIcon v-else :name="blip.icon!" class="glyph" />
  </span>
</template>

<style scoped>
.app {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: var(--size);
  height: var(--size);
  border-radius: var(--tile-r);
  color: #fff;
  box-shadow: var(--tile-shadow);
  background: linear-gradient(170deg, color-mix(in oklab, var(--low) var(--tile-flat), var(--top)), var(--low) 80%);
}
.app::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--tile-gloss);
  box-shadow: var(--tile-in);
}
.person {
  --top: #ffb067;
  --low: #f4600c;
}
.agent {
  --top: #6cb2ff;
  --low: #1d4ed8;
}
.real {
  --top: #fff;
  --low: #fff;
}
img,
.glyph {
  position: relative;
  translate: calc(var(--x) * 3px) calc(var(--y) * 2px);
  filter: var(--tile-lift);
}
/* The file has a tile of its own, with its own corners: a little larger than the icon, only the corners of the material are left. */
.cut {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
}
img {
  width: 100%;
  height: 100%;
  scale: 1.16;
}
.glyph {
  width: 50%;
  height: 50%;
}
</style>
