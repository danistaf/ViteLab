/** Ids de las visuales animadas disponibles para los pasos y demos de las lecciones. */
export const VISUAL_IDS = [
  'startup-race',
  'module-scale',
  'hmr-vs-reload',
  'env-check',
  'scaffold-tree',
  'folder-structure',
  'path-resolver',
  'network-panel',
  'hash-playground',
  'server-compare',
  'git-areas',
  'branch-flow',
  'commit-classifier',
  'deploy-upload',
  'pages-base',
  'deploy-pipeline',
  'postcss-pipeline',
  'browserslist-sandbox',
  'sass-compile',
  'css-minify',
  'supports-check',
] as const

export type KnownVisualId = (typeof VISUAL_IDS)[number]
