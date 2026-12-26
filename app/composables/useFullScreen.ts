/** Puts an element over the whole window, with the top layer of the browser: it also works on phones that have no full screen for a page. */
export function useFullScreen(root: Readonly<Ref<HTMLElement | null>>) {
  const full = ref(false)
  function enlarge(on: boolean) {
    const el = root.value; if (!el || on === full.value) return
    if (on) { el.setAttribute('popover', 'manual'); el.showPopover() } else el.removeAttribute('popover')
    document.documentElement.style.overflow = on ? 'hidden' : ''; full.value = on
  }
  const escape = (event: KeyboardEvent) => { if (full.value && event.key === 'Escape') enlarge(false) }
  onMounted(() => addEventListener('keydown', escape))
  onBeforeUnmount(() => { removeEventListener('keydown', escape); enlarge(false) })
  return { full, enlarge }
}
