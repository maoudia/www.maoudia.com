// The colours of the code: names only. main.css gives them, so that they follow the look of the site.
const paint = (color: string, scope: string[], fontStyle?: string) => ({
  scope,
  settings: { foreground: `var(--code-${color})`, ...(fontStyle && { fontStyle }) },
})
export default {
  name: 'site',
  type: 'light' as const,
  fg: 'var(--code-text)',
  bg: 'transparent',
  settings: [
    { settings: { foreground: 'var(--code-text)' } },
    paint('soft', ['comment', 'punctuation.definition.comment'], 'italic'),
    paint('soft', ['punctuation', 'meta.brace']),
    paint('key', [
      'keyword',
      'storage',
      'entity.name.tag',
      'variable.language',
      'support.type.primitive',
      'constant.language',
    ]),
    paint('type', [
      'storage.type.java',
      'storage.type.generic',
      'storage.type.object.array.java',
      'entity.name.type',
      'entity.other.inherited-class',
      'support.type',
      'support.class',
    ]),
    paint('key', ['storage.type.primitive']),
    paint('name', [
      'entity.name.function',
      'support.function',
      'entity.other.attribute-name',
      'support.type.property-name',
      'meta.object-literal.key',
    ]),
    paint('string', ['string', 'punctuation.definition.string', 'constant.character']),
    paint('number', [
      'constant.numeric',
      'storage.type.annotation',
      'punctuation.definition.annotation',
      'variable.other.constant',
      'constant.other',
    ]),
  ],
}
