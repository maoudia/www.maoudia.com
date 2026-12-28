type Area = 'localStorage' | 'sessionStorage'

/** What this browser kept under a key. Storage can be off: then there is nothing. */
export function savedText(key: string, area: Area = 'localStorage') {
  try {
    return globalThis[area].getItem(key) ?? undefined
  } catch {
    return undefined
  }
}
/** The same, for a value. Somebody else can have written there: what comes back is not checked. */
export function savedJson(key: string, area?: Area): unknown {
  try {
    return JSON.parse(savedText(key, area) ?? 'null')
  } catch {
    return undefined
  }
}
/** Without a text, the key is forgotten. */
export function saveText(key: string, text: string | undefined, area: Area = 'localStorage') {
  try {
    if (text === undefined) globalThis[area].removeItem(key)
    else globalThis[area].setItem(key, text)
  } catch {
    /* Storage can be off or full. The page works without it. */
  }
}
