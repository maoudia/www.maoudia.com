<script setup lang="ts">
// The rooms of the site, each with a small living picture of what is inside. The menu of the header uses the same list.
const { t, to } = useSite()
const big = computed(() => t.value.explore.list.filter((room) => room.art))
const small = computed(() => t.value.explore.list.filter((room) => !room.art))
/** Neurons around the head, in percent. */
const mind = [
  ['spring', 14, 26],
  ['kafka', 30, 70],
  ['kubernetes', 12, 78],
  ['rust', 36, 16],
  ['mcp', 66, 14],
  ['kotlin', 88, 28],
  ['terraform', 68, 74],
  ['google-cloud', 89, 76],
] as const
const blips = [
  ['java', 58, 39],
  ['kubernetes', 40, 47],
  ['mcp', 77, 46],
  ['temporal', 30, 20],
  ['rust', 58, 13],
  ['quarkus', 11, 42],
  ['opencode', 86, 24],
] as const
const covers = [
  'clean-architecture',
  'domain-driven-design',
  'designing-data-intensive-applications',
  'effective-java',
  'rust-for-rustaceans',
]
</script>

<template>
  <section id="rooms" class="scroll-mt-28">
    <h2 class="display max-w-3xl text-4xl sm:text-5xl">
      <a class="anchor" href="#rooms">{{ t.explore.title }}</a>
    </h2>
    <p class="mt-5 max-w-2xl text-lg text-toned">{{ t.explore.text }}</p>
    <ul class="mt-10 grid gap-5 lg:grid-cols-12">
      <li
        v-for="room in big"
        :key="room.to"
        :class="room.art === 'mind' ? 'lg:col-span-7 lg:row-span-2' : 'lg:col-span-5'"
      >
        <NuxtLink :to="to(room.to)" class="room pane r-pane" :class="room.art">
          <div class="art" aria-hidden="true">
            <template v-if="room.art === 'mind'">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <g v-for="([name, x, y], i) in mind" :key="name">
                  <path :d="`M50 46Q${x} 46 ${x} ${y}`" class="nerve" />
                  <path :d="`M50 46Q${x} 46 ${x} ${y}`" class="pulse" pathLength="100" :style="{ '--i': i }" />
                </g>
              </svg>
              <img src="/images/avatar-large.webp" alt="" width="128" height="128" loading="lazy" class="head" />
              <span
                v-for="([name, x, y], i) in mind"
                :key="name"
                class="chip"
                :style="{ left: `${x}%`, top: `${y}%`, '--i': i }"
                ><img :src="`/images/logos/${name}.svg`" alt="" width="40" height="40" loading="lazy"
              /></span>
            </template>
            <template v-else-if="room.art === 'radar'">
              <div class="dish">
                <i class="sweep" /><i class="ring" /><i class="ring two" /><i class="ring three" />
                <span
                  v-for="([name, x, y], i) in blips"
                  :key="name"
                  class="chip tiny"
                  :style="{ left: `${x}%`, top: `${y}%`, '--i': i }"
                  ><img :src="`/images/logos/${name}.svg`" alt="" width="24" height="24" loading="lazy"
                /></span>
              </div>
            </template>
            <template v-else
              ><img
                v-for="(cover, i) in covers"
                :key="cover"
                :src="`/images/books/${cover}.jpg`"
                alt=""
                width="104"
                height="148"
                loading="lazy"
                class="book"
                :style="{ '--i': i - 2 }"
            /></template>
          </div>
          <div class="p-6 sm:p-7">
            <h3
              class="display flex items-center justify-between gap-4 text-2xl"
              :class="room.art === 'mind' && 'sm:text-3xl'"
            >
              {{ room.name }}<UIcon name="i-lucide-arrow-right" class="go size-6 shrink-0" />
            </h3>
            <p class="mt-1.5 text-toned">{{ room.text }}</p>
          </div>
        </NuxtLink>
      </li>
    </ul>
    <ul class="mt-5 grid gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="room in small" :key="room.to">
        <NuxtLink :to="room.to.startsWith('/') ? room.to : to(room.to)" class="door"
          ><UIcon :name="room.icon" class="size-6 shrink-0 text-(--person)" /><span
            ><b>{{ room.name }}</b
            >{{ room.text }}</span
          ></NuxtLink
        >
      </li>
    </ul>
  </section>
</template>

<style scoped>
.room {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  transition: translate 0.4s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.room:hover {
  translate: 0 -4px;
}
.room:focus-visible,
.door:focus-visible {
  outline: 3px solid var(--ui-primary);
  outline-offset: 3px;
}
.go {
  color: var(--person);
  transition: translate 0.3s;
}
.room:hover .go {
  translate: 5px 0;
}
.art {
  position: relative;
  flex: 1;
  min-height: 12.5rem;
  overflow: hidden;
}
.mind .art {
  min-height: 21rem;
}
.art svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.nerve,
.pulse {
  fill: none;
  vector-effect: non-scaling-stroke;
}
.nerve {
  stroke: var(--ui-border-accented);
  stroke-width: 1.5;
}
.pulse {
  opacity: 0;
  stroke: var(--person);
  stroke-width: 3;
  stroke-linecap: round;
}
g:nth-child(even) .pulse {
  stroke: var(--agent);
}
.head {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 8rem;
  height: 8rem;
  translate: -50% -50%;
  transition: scale 0.5s cubic-bezier(0.2, 1.5, 0.4, 1);
}
.room:hover .head {
  scale: 1.08;
}
.chip {
  position: absolute;
  display: grid;
  place-items: center;
  width: 3.6rem;
  height: 3.6rem;
  translate: -50% -50%;
  border-radius: var(--tile-r);
  background: #fff;
  box-shadow: var(--tile-shadow);
}
.chip img {
  width: 74%;
  height: 74%;
  object-fit: contain;
}
.tiny {
  width: 2.4rem;
  height: 2.4rem;
}
.dish {
  position: absolute;
  left: 50%;
  top: 1.5rem;
  width: 21rem;
  max-width: 92%;
  aspect-ratio: 1;
  translate: -50% 0;
}
.radar .art {
  min-height: 14rem;
  mask-image: linear-gradient(#000 78%, transparent);
}
.ring,
.sweep {
  position: absolute;
  inset: 0;
  border-radius: 50%;
}
.ring {
  border: 1.5px solid color-mix(in oklab, var(--ui-text-muted) 38%, transparent);
}
.two {
  inset: 17%;
}
.three {
  inset: 34%;
}
.sweep {
  background: conic-gradient(transparent 70%, color-mix(in oklab, var(--agent) 45%, transparent));
}
.books .art {
  --gap: clamp(2.5rem, 11vw, 3.4rem);
  border-bottom: 1px solid var(--ui-border);
}
.book {
  position: absolute;
  left: 50%;
  bottom: -1.5rem;
  width: 6.5rem;
  height: 9.25rem;
  margin-left: -3.25rem;
  object-fit: cover;
  border-radius: 5px;
  box-shadow: 0 1rem 1.6rem -0.6rem #0f172a80;
  transform-origin: 50% 130%;
  transform: translateX(calc(var(--i) * var(--gap))) rotate(calc(var(--i) * 5deg));
  transition: transform 0.6s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.room:hover .book {
  transform: translateX(calc(var(--i) * var(--gap) * 1.28)) translateY(-0.9rem) rotate(calc(var(--i) * 8deg));
}
.door {
  display: flex;
  gap: 0.8rem;
  height: 100%;
  padding: 1rem;
  border-radius: var(--r-in);
  font-size: 0.875rem;
  line-height: 1.45;
  color: var(--ui-text-toned);
  transition: background 0.25s;
}
.door:hover {
  background: var(--ui-bg);
}
.door b {
  display: block;
  font-size: 1rem;
  color: var(--ui-text-highlighted);
}
@media (prefers-reduced-motion: no-preference) {
  .pulse {
    stroke-dasharray: 9 100;
    animation: fire 4.8s calc(var(--i) * 0.6s) linear infinite;
  }
  .mind .chip {
    animation: bob 5s calc(var(--i) * -0.9s) ease-in-out infinite alternate;
  }
  .sweep {
    animation: turn 7s linear infinite;
  }
  @keyframes fire {
    0% {
      stroke-dashoffset: 9;
      opacity: 1;
    }
    28% {
      opacity: 1;
    }
    32%,
    100% {
      stroke-dashoffset: -100;
      opacity: 0;
    }
  }
  @keyframes bob {
    to {
      margin-top: -0.6rem;
    }
  }
  @keyframes turn {
    to {
      rotate: 1turn;
    }
  }
}
</style>
