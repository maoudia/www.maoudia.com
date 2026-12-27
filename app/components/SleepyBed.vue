<script setup lang="ts">
// Where Symbiose sleeps: in the bar, beside the name. A click wakes it up. The empty bed stays in the page, so that it knows where to fly.
const { t } = useSite()
const asleep = useState('guide-asleep', () => false)
</script>

<template>
  <span class="bed" data-bed>
    <Transition name="nap">
      <button v-if="asleep" data-hint="wake" type="button" :aria-label="t.guide.show" @click="asleep = false">
        <img src="/images/brand/assistant/sleep.webp" alt="" width="360" height="403" /><i aria-hidden="true">z</i
        ><i aria-hidden="true">z</i>
      </button>
    </Transition>
  </span>
</template>

<style scoped>
.bed {
  display: inline-flex;
  align-items: center;
  height: 2.25rem;
}
.bed:empty {
  width: 0;
}
button {
  position: relative;
  display: block;
  width: 2.1rem;
  cursor: pointer;
  border-radius: 0.8rem;
}
button:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}
img {
  display: block;
  width: 100%;
  height: auto;
  transition: scale 0.3s cubic-bezier(0.2, 1.7, 0.4, 1);
}
button:hover img {
  scale: 1.18;
}
i {
  position: absolute;
  right: -0.1rem;
  top: -0.15rem;
  font: 700 0.7rem/1 var(--font-agent);
  color: var(--ui-text-toned);
  opacity: 0;
}
i + i {
  right: -0.45rem;
  top: -0.4rem;
  font-size: 0.55rem;
}
.nap-enter-from,
.nap-leave-to {
  opacity: 0;
  scale: 0.4;
}
@media (prefers-reduced-motion: no-preference) {
  .nap-enter-active {
    transition:
      opacity 0.25s,
      scale 0.4s cubic-bezier(0.2, 1.7, 0.4, 1);
  }
  img {
    animation: breathe 3.6s ease-in-out infinite;
  }
  @keyframes breathe {
    50% {
      transform: scale(1.05);
    }
  }
  i {
    animation: zed 3.6s ease-out infinite;
  }
  i + i {
    animation-delay: 0.7s;
  }
  @keyframes zed {
    0% {
      opacity: 0;
      translate: -4px 6px;
    }
    40% {
      opacity: 1;
    }
    90%,
    100% {
      opacity: 0;
      translate: 3px -4px;
    }
  }
}
</style>
