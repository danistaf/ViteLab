/** Ids de las visuales animadas disponibles para los pasos y demos de las lecciones. */
export const VISUAL_IDS = ['startup-race', 'module-scale', 'hmr-vs-reload'] as const

export type KnownVisualId = (typeof VISUAL_IDS)[number]
