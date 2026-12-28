const VOICE_KEY = 'guide-voice'

/** Reads the answers aloud, only with the voices that live on the device, so that nothing is sent. */
export function useVoice(ended: () => void) {
  const { lang } = useSite()
  const aloud = ref(false)
  const voices = ref<SpeechSynthesisVoice[]>([])
  const voice = computed(() => voices.value.find((one) => one.default) ?? voices.value[0])

  function listVoices() {
    voices.value = speechSynthesis
      .getVoices()
      .filter((one) => one.localService && one.lang.toLowerCase().startsWith(lang.value))
  }
  function speak(text: string) {
    if (!aloud.value || !voice.value) return
    speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(text)
    line.voice = voice.value
    line.lang = voice.value.lang
    line.rate = 1.03
    line.onend = ended
    speechSynthesis.speak(line)
  }
  /** Turned on, it starts with the last answer. */
  function toggle(last?: string) {
    aloud.value = !aloud.value
    if (!aloud.value) speechSynthesis.cancel()
    else if (last) speak(last)
    saveText(VOICE_KEY, String(aloud.value))
  }

  onMounted(() => {
    aloud.value = savedText(VOICE_KEY) === 'true'
    if (!('speechSynthesis' in window)) return
    listVoices()
    speechSynthesis.addEventListener('voiceschanged', listVoices)
  })
  onBeforeUnmount(() => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    speechSynthesis.removeEventListener('voiceschanged', listVoices)
  })
  return { aloud, voice, speak, toggle }
}
export type Voice = ReturnType<typeof useVoice>
