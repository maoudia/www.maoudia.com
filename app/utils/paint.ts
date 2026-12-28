/** The kinds of the code theme (scripts/code-theme.ts). */
export type Paint = 'key' | 'name' | 'string' | 'number' | 'soft'

// Shiki paints the articles while the site is built. This paints the three short formats written in the browser, without shipping Shiki.
const rules = {
  json: /(?<name>"(?:[^"\\]|\\.)*"(?=\s*:))|(?<string>"(?:[^"\\]|\\.)*")|(?<key>\b(?:true|false|null)\b)|(?<number>-?\b\d+(?:\.\d+)?\b)|(?<soft>[{}[\],:]+)/g,
  shell: /(?<string>"[^"\n]*"|'[^'\n]*'|https?:\/\/\S+)|(?<name>(?<=\s)--?[a-z][\w-]*)|(?<key>^[\w.-]+)/gm,
  markdown:
    /(?<key>^#{1,6} [^[\n]*)|(?<name>^[a-zA-Z_]+:(?= |$)|\*\*[^*\n]+\*\*)|(?<string>`[^`\n]+`)|(?<soft>^```.*$|^---$|^> |^\s*(?:[-*]|\d+\.) )/gm,
}

/** Cuts a text into pieces that carry their kind. Every character comes back, in order. */
export function paintText(text: string, language?: keyof typeof rules) {
  const pieces: { text: string; paint?: Paint }[] = []
  let at = 0
  for (const match of text.matchAll(rules[language ?? (/^\s*[{[]/.test(text) ? 'json' : 'shell')])) {
    if (match.index > at) pieces.push({ text: text.slice(at, match.index) })
    pieces.push({
      text: match[0],
      paint: Object.entries(match.groups!).find(([, value]) => value !== undefined)![0] as Paint,
    })
    at = match.index + match[0].length
  }
  if (at < text.length) pieces.push({ text: text.slice(at) })
  return pieces
}
