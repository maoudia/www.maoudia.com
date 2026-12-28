import { askModel, type LocalSession } from './local-model.ts'

export interface PromptRequest {
  prompt: string
  signal: AbortSignal
  write: (text: string) => void
  /** Takes back what a broken session already wrote. */
  clear: () => void
}

/** One session with a model, whichever it is. A session can be closed by the browser, or be full: then a new one takes its place. */
export function keepSession(open: () => Promise<LocalSession>) {
  let session: LocalSession | undefined

  function close() {
    session?.destroy()
    session = undefined
  }
  /** Opens the session before the first question, so that the first answer comes sooner. */
  async function warm(first = open) {
    session = await first()
  }
  /** Nothing when the model answered or was stopped. Otherwise, what went wrong. */
  async function ask({ prompt, signal, write, clear }: PromptRequest): Promise<string | undefined> {
    let why = ''
    for (let attempt = 0; attempt < 2 && !signal.aborted; attempt++) {
      try {
        session ??= await open()
        await askModel(session, prompt, signal, write)
        return
      } catch (error) {
        if (signal.aborted) return
        const { name, message } = error as Error
        // eslint-disable-next-line no-console -- a second try or the facts of the site follow: this is not an error of the page.
        console.warn('Local model:', error)
        why = message
        close()
        clear()
        if (name === 'TimeoutError') break
      }
    }
    return signal.aborted ? undefined : why
  }
  return { warm, ask, close }
}
