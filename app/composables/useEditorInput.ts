// What comes in the editor besides its buttons: a photo that is dropped or pasted, and the shortcuts to go back.
export function useEditorInput(editor: BrandEditor) {
  const badPhoto = ref(false)
  async function addPhoto(file: Blob) {
    badPhoto.value = false
    await editor.addPhoto(file).catch(() => {
      badPhoto.value = true
    })
  }
  function paste(event: ClipboardEvent) {
    const file = [...(event.clipboardData?.files ?? [])].find(({ type: kindOfFile }) => kindOfFile.startsWith('image/'))
    if (!file) return
    event.preventDefault()
    void addPhoto(file)
  }
  /** In a text field, the browser already knows how to go back. */
  function shortcut(event: KeyboardEvent) {
    const { target, key, shiftKey } = event
    const writes = (target as HTMLElement).matches('textarea, input:not([type=range], [type=color])')
    const name = key.toLowerCase()
    if (writes || !(event.metaKey || event.ctrlKey) || !['z', 'y'].includes(name)) return
    event.preventDefault()
    if (shiftKey || name === 'y') editor.redo()
    else editor.undo()
  }
  return { badPhoto, addPhoto, paste, shortcut }
}
