<script setup lang="ts">
// Each cover draws the idea of its article, and plays it on hover. `play` keeps it running.
const props = defineProps<{ kind?: string; play?: boolean }>()
const nodes = [
  [160, 70],
  [90, 150],
  [230, 150],
  [50, 240],
  [130, 240],
  [190, 240],
  [270, 240],
] as const
const edges = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
] as const
const breadth = [0, 1, 2, 3, 4, 5, 6]
const depth = [0, 1, 4, 2, 3, 5, 6]
</script>

<template>
  <svg
    viewBox="0 0 640 320"
    class="cover block size-full"
    :class="props.play && 'play'"
    aria-hidden="true"
    preserveAspectRatio="xMidYMid slice"
  >
    <rect width="640" height="320" class="back" />
    <!-- Two walks of the same tree: level by level, then branch by branch. -->
    <template v-if="kind === 'tree'">
      <g v-for="(order, side) in [breadth, depth]" :key="side" :transform="`translate(${side * 320} 0)`">
        <line
          v-for="[a, b] in edges"
          :key="`${a}${b}`"
          :x1="nodes[a][0]"
          :y1="nodes[a][1]"
          :x2="nodes[b][0]"
          :y2="nodes[b][1]"
          class="wire"
        />
        <circle
          v-for="([x, y], i) in nodes"
          :key="i"
          :cx="x"
          :cy="y"
          r="21"
          class="node"
          :class="side ? 'b' : 'a'"
          :style="{ '--i': order[i] }"
        />
      </g>
      <line x1="320" y1="50" x2="320" y2="270" class="wire" stroke-dasharray="2 8" />
    </template>
    <!-- Events wait in a queue, one worker writes them. -->
    <template v-else-if="kind === 'queue'">
      <rect x="60" y="112" width="380" height="96" rx="20" class="box" />
      <rect
        v-for="n in 6"
        :key="n"
        :x="20 + n * 58"
        y="132"
        width="42"
        height="56"
        rx="9"
        class="event a"
        :style="{ '--i': n }"
      />
      <path d="M452 160h44" class="wire" />
      <path d="m488 150 10 10-10 10" class="wire" />
      <rect x="512" y="82" width="84" height="156" rx="16" class="box" />
      <rect
        v-for="n in 5"
        :key="n"
        x="528"
        :y="80 + n * 24"
        :width="[52, 38, 46, 30, 50][n - 1]"
        height="9"
        rx="4.5"
        class="log b"
        :style="{ '--i': n }"
      />
    </template>
    <!-- A new subscription takes the slot, the old one is cancelled. -->
    <template v-else-if="kind === 'swap'">
      <rect x="236" y="76" width="168" height="168" rx="40" class="box" stroke-dasharray="6 9" />
      <path d="M70 160h500" class="wire" />
      <g class="leave">
        <circle cx="500" cy="160" r="46" class="ghost" />
        <path d="m484 144 32 32m0-32-32 32" class="cross" />
      </g>
      <circle cx="320" cy="160" r="54" class="fill-a slot" />
      <circle cx="140" cy="160" r="46" class="fill-b enter" />
    </template>
    <!-- The same error, seen in development and in production. -->
    <template v-else-if="kind === 'error'">
      <g v-for="side in 2" :key="side" :transform="`translate(${side * 270 - 215} 60)`">
        <rect width="260" height="200" rx="18" class="box" />
        <path d="M0 44h260" class="wire" />
        <circle cx="26" cy="22" r="7" class="fill-b" />
        <rect x="44" y="17" width="70" height="10" rx="5" class="soft" />
        <rect
          v-for="n in 5"
          :key="n"
          x="24"
          :y="44 + n * 24"
          :width="[150, 200, 170, 212, 120][n - 1]"
          height="11"
          rx="5.5"
          :class="side === 1 ? 'trace a' : n === 1 ? 'fill-a' : 'hidden-line'"
          :style="{ '--i': n }"
        />
      </g>
    </template>
    <!-- Calls pass one by one; the ones that change something wait for a person. -->
    <template v-else-if="kind === 'gate'">
      <path d="M60 160h520" class="wire" />
      <circle cx="84" cy="160" r="44" class="fill-a" />
      <rect x="500" y="100" width="92" height="120" rx="18" class="box" />
      <rect
        v-for="n in 3"
        :key="n"
        x="518"
        :y="100 + n * 28"
        :width="[56, 38, 48][n - 1]"
        height="10"
        rx="5"
        class="soft"
      />
      <rect
        v-for="n in 3"
        :key="n"
        :x="110 + n * 44"
        y="146"
        width="30"
        height="28"
        rx="8"
        class="call fill-a"
        :style="{ '--i': n }"
      />
      <g class="barrier"><rect x="312" y="70" width="26" height="180" rx="13" class="fill-b" /></g>
      <circle cx="325" cy="160" r="34" class="box" />
      <path d="m309 160 11 11 21-23" class="yes" />
    </template>
    <!-- One address, two readers: a page for the person, plain text for the agent. -->
    <template v-else-if="kind === 'readers'">
      <path d="M320 160H440C480 160 470 90 510 90M320 160H440C480 160 470 230 510 230" class="wire" />
      <rect x="196" y="84" width="140" height="152" rx="20" class="box" />
      <rect x="216" y="106" width="100" height="42" rx="10" class="fill-b" />
      <rect
        v-for="n in 3"
        :key="n"
        x="216"
        :y="144 + n * 20"
        :width="[100, 72, 88][n - 1]"
        height="9"
        rx="4.5"
        class="soft"
      />
      <circle cx="546" cy="90" r="40" class="fill-b enter-b" />
      <rect x="506" y="190" width="80" height="80" rx="26" class="fill-a enter-a" />
      <rect v-for="n in 2" :key="`e${n}`" :x="506 + n * 22" y="218" width="10" height="24" rx="5" fill="white" />
      <circle cx="96" cy="160" r="30" class="ghost" />
      <path d="M126 160h70" class="wire" />
    </template>
    <!-- Changes run through gates. A faulty one goes back. -->
    <template v-else-if="kind === 'pipeline'">
      <path d="M50 160h540" class="wire" />
      <rect
        v-for="n in 4"
        :key="n"
        :x="70 + n * 100"
        y="92"
        width="22"
        height="136"
        rx="11"
        :class="n === 4 ? 'fill-b' : 'gate'"
      />
      <circle cx="90" cy="160" r="22" class="fill-a flow" />
      <rect x="68" y="138" width="44" height="44" rx="8" class="fault" />
    </template>
    <!-- Two ways to the same place: through documents, or through checks. -->
    <template v-else-if="kind === 'paths'">
      <path
        d="M96 160C150 160 150 90 210 90H430C490 90 490 160 546 160M96 160C150 160 150 230 210 230H430C490 230 490 160 546 160"
        class="wire"
      />
      <g v-for="n in 3" :key="n">
        <rect :x="142 + n * 76" y="58" width="52" height="64" rx="10" class="box" />
        <rect
          v-for="l in 3"
          :key="l"
          :x="152 + n * 76"
          :y="58 + l * 14"
          :width="[32, 22, 28][l - 1]"
          height="6"
          rx="3"
          class="fill-a"
        />
      </g>
      <g v-for="n in 3" :key="`c${n}`">
        <circle :cx="168 + n * 76" cy="230" r="28" class="box" />
        <path :d="`m${156 + n * 76} 230 9 9 16-18`" class="yes" />
      </g>
      <circle cx="84" cy="160" r="30" class="fill-b" />
      <rect x="528" y="130" width="60" height="60" rx="18" class="fill-a" />
    </template>
    <!-- A key in two parts, for two kinds of attack. -->
    <template v-else-if="kind === 'shield'">
      <path d="M40 160h170M430 160h170" class="wire" stroke-dasharray="2 9" />
      <path d="M320 52 424 88v74c0 62-46 96-104 114-58-18-104-52-104-114V88Z" class="box" />
      <path d="M320 52v224c-58-18-104-52-104-114V88Z" class="fill-a half" />
      <path d="M320 52 424 88v74c0 62-46 96-104 114Z" class="fill-b half two" />
      <circle cx="320" cy="146" r="25" fill="none" stroke="white" stroke-width="11" />
      <path d="M320 171v54m0-20h20m-20 20h26" fill="none" stroke="white" stroke-width="11" stroke-linecap="round" />
      <circle v-for="n in 3" :key="n" cx="84" :cy="70 + n * 45" r="13" class="ghost knock" :style="{ '--i': n }" />
      <rect v-for="n in 3" :key="`r${n}`" x="543" :y="57 + n * 45" width="26" height="26" rx="8" class="ghost" />
    </template>
    <!-- Three machines, one cluster. -->
    <template v-else-if="kind === 'rack'">
      <path d="M320 96v34M320 130H150v30M320 130h170v30M320 130v30" class="wire" />
      <rect x="268" y="42" width="104" height="54" rx="16" class="fill-b" />
      <path
        d="m300 69 14 13 26-26"
        fill="none"
        stroke="white"
        stroke-width="8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <g v-for="n in 3" :key="n">
        <rect :x="n * 170 - 90" y="160" width="140" height="106" rx="18" class="box" />
        <g v-for="l in 3" :key="l">
          <rect :x="n * 170 - 70" :y="150 + l * 28" width="72" height="12" rx="6" class="soft" />
          <circle
            :cx="n * 170 + 26"
            :cy="156 + l * 28"
            r="7"
            class="node a"
            stroke-width="0"
            :style="{ '--i': (n + l) % 5 }"
          />
        </g>
      </g>
    </template>
    <!-- A document picks up a product on its way through. -->
    <template v-else>
      <path d="M60 170h520M320 74v60" class="wire" />
      <g class="doc in">
        <rect x="66" y="112" width="96" height="116" rx="14" class="box" />
        <rect
          v-for="n in 3"
          :key="n"
          x="82"
          :y="112 + n * 24"
          :width="[64, 44, 56][n - 1]"
          height="9"
          rx="4.5"
          class="fill-a"
        />
      </g>
      <rect x="262" y="112" width="116" height="116" rx="58" class="box" />
      <circle cx="320" cy="170" r="26" class="fill-a gear" stroke-dasharray="10 6" />
      <rect x="284" y="34" width="72" height="40" rx="12" class="fill-b product" />
      <g class="doc out">
        <rect x="478" y="98" width="96" height="144" rx="14" class="box" />
        <rect
          v-for="n in 3"
          :key="n"
          x="494"
          :y="98 + n * 24"
          :width="[64, 44, 56][n - 1]"
          height="9"
          rx="4.5"
          class="fill-a"
        />
        <rect x="494" y="194" width="64" height="30" rx="8" class="fill-b" />
      </g>
    </template>
  </svg>
</template>

<style scoped>
.back {
  fill: color-mix(in oklab, var(--sky-c) 34%, var(--ui-bg));
}
.gate {
  fill: var(--ui-text-highlighted);
}
.fault {
  fill: none;
  stroke: var(--ui-error);
  stroke-width: 5;
  opacity: 0;
}
.wire {
  stroke: var(--ui-border-accented);
  stroke-width: 2.5;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.box {
  fill: var(--ui-bg);
  stroke: var(--ui-border-accented);
  stroke-width: 2.5;
}
.soft {
  fill: var(--ui-bg-accented);
}
.hidden-line {
  fill: none;
  stroke: var(--ui-border-accented);
  stroke-width: 2;
  stroke-dasharray: 4 5;
}
.a {
  --c: var(--agent);
}
.b {
  --c: var(--person);
}
.node {
  fill: var(--c);
  stroke: var(--ui-bg);
  stroke-width: 5;
}
.event,
.log,
.trace {
  fill: var(--c);
}
.fill-a {
  fill: var(--agent);
}
.fill-b {
  fill: var(--person);
}
.ghost {
  fill: none;
  stroke: var(--ui-border-accented);
  stroke-width: 2.5;
  stroke-dasharray: 5 7;
}
.cross {
  stroke: var(--ui-text-dimmed);
  stroke-width: 4;
  stroke-linecap: round;
}
.yes {
  fill: none;
  stroke: var(--person);
  stroke-width: 7;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 50;
}
.gear {
  fill: none;
  stroke: var(--agent);
  stroke-width: 9;
  transform-origin: 320px 170px;
}

@media (prefers-reduced-motion: no-preference) {
  /* At rest a cover shows the finished drawing. */
  :global(article:not(:hover, :focus-within) .cover:not(.play) *) {
    animation-name: none !important;
  }
  .node {
    animation: visit 4.2s calc(var(--i) * 0.42s) infinite both;
  }
  .event {
    animation: move 1.4s linear infinite;
  }
  .log {
    animation: write 3.5s calc(var(--i) * 0.5s) infinite both;
    transform-box: fill-box;
  }
  .trace {
    animation: write 3.5s calc(var(--i) * 0.2s) infinite both;
    transform-box: fill-box;
  }
  .slot {
    animation: cancel 3s infinite;
  }
  .enter {
    animation: take 3s infinite;
  }
  .call {
    animation: pass 3.6s calc(var(--i) * -0.5s) infinite both;
  }
  .yes {
    animation: agree 3.6s infinite;
  }
  .flow {
    animation: run 3.2s cubic-bezier(0.4, 0, 0.3, 1) infinite;
  }
  .fault {
    animation: return 3.2s infinite;
  }
  .enter-a {
    animation: read 3s infinite;
    transform-origin: 546px 230px;
  }
  .enter-b {
    animation: read 3s 1.5s infinite;
    transform-origin: 546px 90px;
  }
  @keyframes run {
    0% {
      transform: none;
      opacity: 1;
    }
    80% {
      transform: translateX(470px);
      opacity: 1;
    }
    90%,
    100% {
      transform: translateX(470px);
      opacity: 0;
    }
  }
  @keyframes return {
    0% {
      transform: none;
      opacity: 1;
    }
    35% {
      transform: translateX(170px);
      opacity: 1;
    }
    70%,
    100% {
      transform: none;
      opacity: 0;
    }
  }
  @keyframes read {
    0%,
    60%,
    100% {
      transform: none;
    }
    25% {
      transform: scale(1.12);
    }
  }
  .half {
    animation: guard 4s infinite;
  }
  .two {
    animation-delay: 0.35s;
  }
  .knock {
    animation: knock 4s calc(var(--i) * 0.3s) infinite;
  }
  @keyframes guard {
    0%,
    30%,
    100% {
      filter: none;
    }
    45% {
      filter: brightness(1.2);
    }
  }
  @keyframes knock {
    0%,
    100% {
      transform: none;
    }
    40% {
      transform: translateX(118px);
    }
    55% {
      transform: translateX(20px);
    }
  }
  .gear {
    animation: spin 6s linear infinite;
  }
  .product {
    animation: drop 3s infinite;
  }
  .in {
    animation: feed 3s infinite;
  }
  .out {
    animation: leave 3s infinite;
  }
  @keyframes pass {
    0%,
    40% {
      transform: none;
      opacity: 1;
    }
    75% {
      transform: translateX(250px);
      opacity: 1;
    }
    80%,
    100% {
      transform: translateX(250px);
      opacity: 0;
    }
  }
  @keyframes agree {
    0%,
    15% {
      stroke-dashoffset: 50;
    }
    35%,
    100% {
      stroke-dashoffset: 0;
    }
  }
  @keyframes visit {
    0% {
      fill: var(--ui-bg-accented);
    }
    6%,
    80% {
      fill: var(--c);
    }
    90%,
    100% {
      fill: var(--ui-bg-accented);
    }
  }
  @keyframes move {
    to {
      transform: translateX(58px);
    }
  }
  @keyframes write {
    0% {
      transform: scaleX(0);
    }
    14%,
    90% {
      transform: none;
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
  @keyframes cancel {
    0%,
    30% {
      transform: none;
      opacity: 1;
    }
    60%,
    100% {
      transform: translateX(180px);
      opacity: 0;
    }
  }
  @keyframes take {
    0%,
    30% {
      transform: none;
    }
    60%,
    100% {
      transform: translateX(180px);
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes drop {
    0% {
      transform: none;
    }
    45% {
      transform: translateY(116px);
      opacity: 1;
    }
    55% {
      transform: translateY(116px);
      opacity: 0;
    }
    56% {
      transform: none;
      opacity: 0;
    }
    80% {
      opacity: 1;
    }
  }
  @keyframes feed {
    0%,
    10% {
      transform: none;
      opacity: 1;
    }
    45% {
      transform: translateX(170px);
      opacity: 0;
    }
    46% {
      transform: none;
      opacity: 0;
    }
    80% {
      opacity: 1;
    }
  }
  @keyframes leave {
    0%,
    45% {
      transform: translateX(-150px);
      opacity: 0;
    }
    75%,
    92% {
      transform: none;
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
}
</style>
