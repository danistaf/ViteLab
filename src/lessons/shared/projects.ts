/**
 * Ayudas de datos para describir instantáneas del proyecto en las lecciones.
 * Solo construyen objetos ProjectSnapshot a partir del contenido real capturado.
 */
import { NODE_MODULES_PACKAGES, packageLockStub } from '../../content/realOutputs'
import { VANILLA_TEMPLATE } from '../../content/viteTemplate'
import { minifyCss } from '../../engine/simulator/build'
import { contentHash } from '../../engine/simulator/hash'
import type { ProjectSnapshot } from '../../engine/types'

/** Archivos que crea `npm create vite@latest <name> -- --template vanilla` */
export function vanillaTemplate(name: string): ProjectSnapshot {
  return Object.fromEntries(
    Object.entries(VANILLA_TEMPLATE).map(([path, entry]) => [
      path,
      entry.kind === 'text'
        ? { kind: 'text', content: entry.content.replaceAll('__NAME__', name) }
        : entry,
    ]),
  )
}

/** Lo que añade `npm install`: node_modules/ y package-lock.json */
export function installArtifacts(name: string): ProjectSnapshot {
  return {
    ...Object.fromEntries(
      NODE_MODULES_PACKAGES.map((p) => [`node_modules/${p}`, { kind: 'dir' as const }]),
    ),
    'package-lock.json': { kind: 'text', content: packageLockStub(name) },
  }
}

/* ------------------------------------------------------------------ */
/* Proyecto del curso: «Mi web», creado en la lección 3 como mi-web     */
/* ------------------------------------------------------------------ */

export const PROJECT_NAME = 'mi-web'

/** Archivos de demostración de la plantilla que se borran en la lección 4 */
export const TEMPLATE_LEFTOVERS = [
  'src/counter.js',
  'src/assets/hero.png',
  'src/assets/javascript.svg',
  'src/assets/vite.svg',
  'public/icons.svg',
] as const

interface IndexOptions {
  /** Ruta del script de entrada */
  script: string
  /** Ruta del logo en la cabecera (desde la lección 5) */
  logo?: string
  /** Pie de página (desde la lección 8) */
  footer?: boolean
  /** Menú de navegación en la cabecera (desde la lección 11) */
  nav?: boolean
}

/** index.html del proyecto del curso, en español y sin el contenido de demostración */
export function courseIndexHtml({ script, logo, footer, nav }: IndexOptions): string {
  const logoTag = logo
    ? `      <img class="logo" src="${logo}" alt="Logo de Mi web" width="64" height="64" />\n`
    : ''
  const navTag = nav
    ? `      <nav class="menu" aria-label="Principal">
        <a href="#inicio">Inicio</a>
        <a href="#contacto">Contacto</a>
      </nav>
`
    : ''
  const footerTag = footer ? `    <footer class="pie">Hecho con Vite</footer>\n` : ''
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mi web</title>
  </head>
  <body>
    <header class="cabecera">
${logoTag}      <h1>Mi web</h1>
      <p>Aprendiendo Vite paso a paso</p>
${navTag}    </header>
    <main id="app"></main>
${footerTag}    <script type="module" src="${script}"></script>
  </body>
</html>
`
}

/** main.js del proyecto del curso; `cssImport` es la ruta de la hoja de estilos */
export function courseMainJs(cssImport: string): string {
  return `import '${cssImport}'

document.querySelector('#app').innerHTML = \`
  <h2>Hola</h2>
  <p>Este proyecto crece contigo en cada lección.</p>
\`
`
}

/** Hoja de estilos del proyecto del curso; `accent` es el color de la cabecera */
export function courseStyleCss(accent = '#5b3cc4'): string {
  return `:root {
  --color-texto: #1d1b3a;
  --color-acento: ${accent};
  --fondo: #f7f6fb;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--color-texto);
  background: var(--fondo);
}

.cabecera {
  padding: 2rem 1.5rem;
  color: #fff;
  background: var(--color-acento);
}

.cabecera h1 {
  margin: 0;
}

.logo {
  display: block;
  margin-bottom: 0.5rem;
}

main {
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
}

.pie {
  padding: 1rem;
  text-align: center;
  color: #fff;
  background: var(--color-texto);
}
`
}

/** Logo del proyecto (lección 5): una imagen PNG mayor de 4 KiB, para que el build le ponga hash */
export const LOGO_PATH = 'src/assets/images/logo.png'
export const LOGO = { kind: 'image', format: 'png', bytes: 6214, alt: 'Logo de Mi web' } as const

/**
 * Hoja de estilos tal como la deja `npm run build` (minificada y con hash en el nombre).
 * Coincide con el build simulado cuando el CSS no tiene url().
 */
export function builtCss(css: string): { filename: string; content: string } {
  const content = minifyCss(css)
  return { filename: `dist/assets/index-${contentHash(content)}.css`, content }
}

/** index.html tal como queda al final de la fase 3 (lección 8) */
export const PHASE3_INDEX = courseIndexHtml({
  script: '/src/js/main.js',
  logo: `/${LOGO_PATH}`,
  footer: true,
})

/** URL del repositorio de ejemplo en GitHub (simulado) */
export const REPO_URL = 'https://github.com/alumno/mi-web.git'

/** vite.config.js con la base de GitHub Pages para el repositorio del curso (lección 13) */
export const VITE_CONFIG_PAGES = `import { defineConfig } from 'vite'

export default defineConfig({
  base: '/mi-web/',
})
`

/**
 * Workflow de GitHub Pages de la documentación de Vite (vite.dev/guide/static-deploy,
 * consultada el 5 dic 2026). La documentación fija cada acción por su commit; aquí se
 * muestra la etiqueta de versión que indica su comentario, más fácil de leer.
 */
export const DEPLOY_WORKFLOW = `# Simple workflow for deploying static content to GitHub Pages
name: Deploy static content to Pages

on:
  # Runs on pushes targeting the default branch
  push:
    branches: ['main']

  # Allows you to run this workflow manually from the Actions tab
  workflow_dispatch:

# Sets the GITHUB_TOKEN permissions to allow deployment to GitHub Pages
permissions:
  contents: read
  pages: write
  id-token: write

# Allow one concurrent deployment
concurrency:
  group: 'pages'
  cancel-in-progress: true

jobs:
  # Single deploy job since we're just deploying
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7
      - name: Set up Node
        uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Setup Pages
        uses: actions/configure-pages@v6
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v5
        with:
          # Upload dist folder
          path: './dist'
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v5
`
