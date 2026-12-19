/** The design directions served by this site, in the order they are presented. */
export const DIRECTIONS = [
  { id: 'steps', number: 1, path: '/', name: 'Step by step' },
  { id: 'bridge', number: 2, path: '/2/', name: 'The bridge' },
  { id: 'globe', number: 3, path: '/3/', name: 'The globe' },
] as const

export type DirectionId = (typeof DIRECTIONS)[number]['id']

/** The case study, which explains how the directions were made. */
export const CASE_STUDY = { id: 'case-study', path: '/case-study/', name: 'Case study' } as const

/** Every page the switcher can mark as current. */
export type PageId = DirectionId | typeof CASE_STUDY.id
