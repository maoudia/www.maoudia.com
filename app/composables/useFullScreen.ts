/** Puts an element over the whole window, with the top layer of the browser: it also works on phones that have no full screen for a page.
 * `keys` are the keys of the scene while it is there, by the name of the key or by its place on the keyboard. */
export function useFullScreen(root: Readonly<Ref<HTMLElement | null>>, keys: Record<string, () => void> = {}) {
  const full = ref(false)
  function enlarge(on: boolean) {
    const el = root.value
    if (!el || on === full.value) return
    if (on) {
      el.setAttribute('popover', 'manual')
      el.showPopover()
    } else el.removeAttribute('popover')
    document.documentElement.style.overflow = on ? 'hidden' : ''
    full.value = on
  }
  function press(event: KeyboardEvent) {
    if (!full.value) return
    if (event.key === 'Escape') {
      enlarge(false)
      return
    }
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      (event.target as Element).closest?.('input, textarea, select, [role="slider"]')
    )
      return
    const act = keys[event.key] ?? keys[event.code]
    if (act) {
      event.preventDefault()
      act()
    }
  }
  onMounted(() => addEventListener('keydown', press))
  onBeforeUnmount(() => {
    removeEventListener('keydown', press)
    enlarge(false)
  })
  return { full, enlarge }
}
