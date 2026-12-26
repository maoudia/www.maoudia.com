<script setup lang="ts">
/** A layered app icon: the tile, then the logo in front. They part with --x and --y, set by the parent. */
const props = defineProps<{ blip: Pick<Blip, 'name' | 'icon' | 'ai'> }>()
const logo = computed(() => props.blip.icon ? undefined : logoOf(props.blip.name.en))
</script>

<template>
  <span class="app" :class="[blip.ai ? 'agent' : 'person', logo && 'real']" aria-hidden="true">
    <img v-if="logo" :src="logo" alt="" width="96" height="96" loading="lazy">
    <UIcon v-else :name="blip.icon!" class="glyph" />
  </span>
</template>

<style scoped>
.app { position: relative; display: grid; place-items: center; flex: none; width: var(--size); height: var(--size); overflow: hidden; border-radius: 23%; color: #fff; box-shadow: 0 0.9rem 1.6rem -0.7rem color-mix(in oklab, var(--low) 60%, transparent), 0 2px 4px #0f172a1f; background: linear-gradient(170deg, var(--top), var(--low) 80%); }
.app::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 1.5px 0 #ffffffb0, inset 0 0 0 1px #ffffff38; }
.person { --top: #ffb067; --low: #f4600c; }
.agent { --top: #6cb2ff; --low: #1d4ed8; }
.real { --top: #fff; --low: #dfe7f3; box-shadow: 0 0.9rem 1.6rem -0.8rem #33415580, 0 0 0 1px #0f172a14; }
img, .glyph { position: relative; translate: calc(var(--x) * 3px) calc(var(--y) * 2px); filter: drop-shadow(0 3px 4px #0f172a38); }
img { width: 100%; height: 100%; }
.glyph { width: 50%; height: 50%; }
</style>
