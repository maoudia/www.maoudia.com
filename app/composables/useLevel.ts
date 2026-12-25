/** The way of working the visitor looks at, shared by the portrait, the guide and the games. */
export const useLevel = () => useState<Level>('level', () => 'boosted')
/** Where a person put the line of Fusion, from 0 (agents alone) to 100 (a person alone). It starts in the middle of the nose. */
export const useSplit = () => useState('split', () => 50)
