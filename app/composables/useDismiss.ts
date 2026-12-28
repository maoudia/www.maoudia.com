/** Closes what floats over the page: a touch outside, or Escape. `inside` is what may be touched without closing it. */
export function useDismiss(inside: string, open: Readonly<Ref<boolean>>, close: () => void) {
  const touch = (event: PointerEvent) => {
    if (open.value && !(event.target as Element).closest?.(inside)) close()
  }
  const press = (event: KeyboardEvent) => {
    if (open.value && event.key === 'Escape') close()
  }
  onMounted(() => {
    addEventListener('pointerdown', touch)
    addEventListener('keydown', press)
  })
  onBeforeUnmount(() => {
    removeEventListener('pointerdown', touch)
    removeEventListener('keydown', press)
  })
}
