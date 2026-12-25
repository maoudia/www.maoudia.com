/** The way of working the visitor looks at, shared by the portrait, the guide and the games. */
export const useLevel = () => useState<Level>('level', () => 'boosted')
