<script setup lang="ts">
const { lang } = useSite()
const { data } = await useRoles()
</script>

<template>
  <div class="not-prose">
    <section
      v-for="role in data?.toReversed()"
      :id="roleId(role.path)"
      :key="role.path"
      class="role relative grid scroll-mt-28 gap-x-8 pb-12 pl-8 sm:grid-cols-[9.5rem_minmax(0,1fr)]"
      :class="['board', 'local', 'page'].includes(role.world) && 'own'"
    >
      <p class="when pt-0.5 text-sm text-muted">{{ period(role, lang) }}</p>
      <div>
        <div class="flex items-center gap-4">
          <span class="flex shrink-0 gap-2"
            ><img
              v-for="mark in companyMarks(role)"
              :key="mark"
              :src="`/images/companies/${mark}.webp`"
              alt=""
              :data-hint="companyName(mark)"
              width="52"
              height="52"
              loading="lazy"
              class="mark size-13"
          /></span>
          <div>
            <h3 class="display text-xl">{{ role.title }}</h3>
            <p class="mt-0.5 text-toned">{{ role.company }}</p>
          </div>
        </div>
        <p class="mt-3 font-medium text-highlighted">{{ role.summary }}</p>
        <ul class="brings mt-3 flex flex-wrap gap-1.5">
          <li v-for="item in role.brings" :key="item.name">
            <UBadge :label="item.name" color="secondary" variant="subtle" class="tag" />
          </li>
        </ul>
        <ContentRenderer :value="role" />
        <ul class="stack mt-4 flex flex-wrap gap-1.5">
          <li v-for="item in role.stack" :key="item">
            <UBadge color="neutral" variant="soft" class="tag gap-1.5"
              ><img
                v-if="logoOf(item)"
                :src="logoOf(item)"
                alt=""
                width="18"
                height="18"
                loading="lazy"
                class="-ml-0.5 size-4.5 rounded-[4px] bg-white"
              />{{ item }}</UBadge
            >
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.role::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 1rem;
  bottom: -0.4rem;
  width: 2px;
  background: var(--ui-border-accented);
}
.role::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0.4rem;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--person);
}
</style>
