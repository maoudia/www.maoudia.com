import type { FunctionalComponent } from 'vue'

/** A short text in the colours of the code, for a `<pre>`. */
const CodeText: FunctionalComponent<{ code: string; language?: Parameters<typeof paintText>[1] }> = ({
  code,
  language,
}) =>
  paintText(code, language).map(({ text, paint }) =>
    paint ? h('span', { style: { color: `var(--code-${paint})` } }, text) : text,
  )
CodeText.props = ['code', 'language']
export default CodeText
