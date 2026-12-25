/** The way of working the visitor looks at, shared by the rings of the hero and the guide. */
export const useLevel = () => useState<Level>('level', () => 'boosted')
