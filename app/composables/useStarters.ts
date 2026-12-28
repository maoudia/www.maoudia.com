const some = <T>(list: T[]) => [...list].sort(() => Math.random() - 0.5).slice(0, 3)

/** Other questions and other places each time the panel opens. */
export function useStarters() {
  const { lang } = useSite()
  const guide = computed(() => guideText[lang.value])
  const tries = ref(some(guide.value.try))
  const places = ref(some(guide.value.go))
  function shuffle() {
    tries.value = some(guide.value.try.filter((one) => !tries.value.includes(one)))
    places.value = some(guide.value.go.filter((one) => !places.value.some((old) => old.to === one.to)))
  }
  return { tries, places, shuffle }
}
export type Starters = ReturnType<typeof useStarters>
