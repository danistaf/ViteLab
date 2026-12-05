/**
 * Salidas REALES capturadas el 5 dic 2026 en Windows con:
 * Node v22.14.0, npm 11.6.2, git 2.38.1, create-vite 9.4.0 y Vite 8.4.1,
 * sobre un proyecto creado con `npm create vite@latest mi-web -- --template vanilla`.
 *
 * La terminal simulada las reproduce. Los tamaños del build se recalculan a partir
 * del proyecto virtual; el peso gzip es una aproximación (ver DECISIONES.md).
 * Si cambias de versión de Vite, vuelve a capturarlas y actualiza este archivo.
 */
export const CAPTURED = {
  date: '2026-12-05',
  node: 'v22.14.0',
  npm: '11.6.2',
  git: 'git version 2.38.1.windows.1',
  createVite: '9.4.0',
  vite: '8.4.1',
} as const

/** `npm install` en un proyecto recién creado */
export const NPM_INSTALL_OUTPUT = [
  'added 16 packages, and audited 17 packages in 6s',
  '',
  '8 packages are looking for funding',
  '  run `npm fund` for details',
  '',
  'found 0 vulnerabilities',
]

/** Paquetes que aparecen en node_modules/ tras `npm install` */
export const NODE_MODULES_PACKAGES = [
  '@oxc-project',
  '@rolldown',
  'detect-libc',
  'fdir',
  'lightningcss',
  'nanoid',
  'picocolors',
  'picomatch',
  'postcss',
  'rolldown',
  'source-map-js',
  'tinyglobby',
  'vite',
]

export const DEV_PORT = 5173
export const PREVIEW_PORT = 4173

/** Tiempo de arranque observado en `npm run dev` */
export const DEV_READY_MS = 269

/** package-lock.json simplificado que deja `npm install` en el proyecto virtual */
export function packageLockStub(name: string): string {
  return `{\n  "name": "${name}",\n  "version": "0.0.0",\n  "lockfileVersion": 3,\n  "requires": true,\n  "packages": {\n    "…": "(simplificado: npm anota aquí la versión exacta de cada paquete instalado)"\n  }\n}\n`
}

/** dist/index.html real del build de la plantilla vanilla (Vite 8.4.1) */
export const REAL_DIST_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>mi-web</title>
    <script type="module" crossorigin src="/assets/index-CAoPt-vL.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-CsUDhMuy.css">
  </head>
  <body>
    <div id="app"></div>
  </body>
</html>
`
