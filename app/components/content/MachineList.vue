<script setup lang="ts">
// Three computers, told the way a system tells about itself.
const { lang } = useSite()
const texts = computed(() => usesText[lang.value])
</script>

<template>
  <ul class="not-prose mt-6 grid gap-5 lg:grid-cols-3">
    <li
      v-for="(one, i) in machines"
      :key="one.name"
      class="pane r-pane flex flex-col p-6 sm:p-7"
      :class="i ? '' : 'main'"
    >
      <div class="lid" aria-hidden="true">
        <img :src="`/images/logos/${one.logo}.svg`" alt="" width="72" height="72" loading="lazy" />
      </div>
      <p class="mt-6 text-sm text-toned">{{ i ? texts.before : texts.daily }}</p>
      <h3 class="display mt-1 text-2xl">{{ one.name }}</h3>
      <p class="mt-3 flex flex-wrap gap-2">
        <span
          v-for="big in spec(one, lang).slice(1, 4)"
          :key="big.key"
          class="tag rounded-full px-3 py-1 text-sm font-semibold text-highlighted"
          >{{ big.value }}</span
        >
      </p>
      <dl class="mt-5 divide-y divide-default text-sm">
        <div
          v-for="line in spec(one, lang).filter(({ key }) => !['cpu', 'memory', 'disk'].includes(key))"
          :key="line.key"
          class="flex justify-between gap-6 py-2.5"
        >
          <dt class="text-toned">{{ line.name }}</dt>
          <dd class="text-right font-medium text-highlighted">{{ line.value }}</dd>
        </div>
      </dl>
    </li>
  </ul>
</template>

<style scoped>
/* The lid of a laptop, half open. */
.lid {
  position: relative;
  display: grid;
  place-items: center;
  width: 13rem;
  height: 8.25rem;
  margin: 0 auto 0.6rem;
  border-radius: 0.9rem 0.9rem 0.3rem 0.3rem;
  background: linear-gradient(150deg, #7f8dab, #46536f);
  box-shadow:
    inset 0 1.5px 0 #ffffff70,
    0 1.2rem 2rem -1.2rem #1e293b99;
}
.main .lid {
  background: linear-gradient(150deg, #6aa9ff, #1d4ed8 55%, #ff7a2f 130%);
}
.lid::after {
  content: '';
  position: absolute;
  inset: auto -1.4rem -0.55rem;
  height: 0.6rem;
  border-radius: 0.2rem 0.2rem 0.6rem 0.6rem;
  background: linear-gradient(#dde4f0, #98a5bf);
  box-shadow: 0 0.8rem 1.2rem -0.5rem #1e293b80;
}
.lid img {
  width: 4.25rem;
  height: 4.25rem;
}
</style>
