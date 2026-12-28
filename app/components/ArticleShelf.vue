<script setup lang="ts">
// Articles as slabs on a shelf: the one in the middle faces you, the others turn away.
defineProps<{ articles: Article[] }>()
const { t } = useSite()
const shelf = useTemplateRef('shelf')
const { still } = useLook()
// The second one starts in the middle, so that the shelf is full on both sides.
onMounted(() => {
  const list = shelf.value!
  if (list.clientWidth > 900)
    list.scrollLeft = (list.children[1] as HTMLElement | undefined)?.offsetLeft
      ? list.children[1]!.getBoundingClientRect().x - list.children[0]!.getBoundingClientRect().x
      : 0
})
const slide = (way: number) =>
  shelf.value?.scrollBy({
    left: way * Math.min(shelf.value.clientWidth * 0.8, 460),
    behavior: still() ? 'auto' : 'smooth',
  })
</script>

<template>
  <div class="relative">
    <ul ref="shelf" class="shelf" tabindex="0" :aria-label="t.latest">
      <li v-for="article in articles" :key="article.path">
        <div class="slab"><ArticleCard :article="article" turned class="h-full" /></div>
      </li>
    </ul>
    <div class="mt-2 flex justify-center gap-2">
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="outline"
        size="lg"
        :aria-label="t.previous"
        @click="slide(-1)"
      />
      <UButton
        icon="i-lucide-arrow-right"
        color="neutral"
        variant="outline"
        size="lg"
        :aria-label="t.next"
        @click="slide(1)"
      />
    </div>
  </div>
</template>

<style scoped>
.shelf {
  display: flex;
  gap: 1.5rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 2.5rem max(1.25rem, calc(50vw - 12.5rem)) 3.5rem;
  scrollbar-width: none;
  outline-offset: -4px;
}
.shelf > li {
  flex: 0 0 min(25rem, 82vw);
  scroll-snap-align: center;
  perspective: 1100px;
}
.slab {
  height: 100%;
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view(inline)) {
    .shelf > li {
      view-timeline: --slab inline;
    }
    .slab {
      animation: turn linear both;
      animation-timeline: --slab;
    }
    @keyframes turn {
      0% {
        transform: rotateY(-42deg) scale(0.82) translateX(-14%);
      }
      42%,
      58% {
        transform: none;
      }
      100% {
        transform: rotateY(42deg) scale(0.82) translateX(14%);
      }
    }
  }
}
</style>
