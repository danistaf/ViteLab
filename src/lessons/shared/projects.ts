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
export const LOGO = {
  kind: 'image',
  format: 'png',
  bytes: 6214,
  width: 128,
  height: 128,
  alt: 'Logo de Mi web',
  preview: 'curso/logo.png',
} as const

/**
 * Hoja de estilos tal como la deja `npm run build` (minificada y con hash en el nombre).
 * Coincide con el build simulado cuando el CSS no tiene url().
 */
export function builtCss(css: string): { filename: string; content: string } {
  const content = minifyCss(css)
  // Vite termina el archivo con un salto de línea
  return { filename: `dist/assets/index-${contentHash(content)}.css`, content: `${content}\n` }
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

/** Color de acento del proyecto desde la lección 6 */
export const COURSE_ACCENT = '#c2410c'

/** Estilos del menú (fase 6): un fondo translúcido con desenfoque y enlaces sin selección de texto */
export const MENU_CSS = `
.menu {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: rgb(255 255 255 / 0.15);
  backdrop-filter: blur(8px);
  user-select: none;
}

.menu a {
  color: #fff;
  text-decoration: none;
}
`

/** Menú con un fondo opaco de respaldo y el translúcido solo si hay backdrop-filter (lección 19) */
export const MENU_CSS_SUPPORTS = `
.menu {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: var(--color-texto);
  backdrop-filter: blur(8px);
  user-select: none;
}

@supports (backdrop-filter: blur(8px)) {
  .menu {
    background: rgb(255 255 255 / 0.15);
  }
}

.menu a {
  color: #fff;
  text-decoration: none;
}
`

/** style.css del proyecto en la fase 6 */
export const PHASE6_STYLE = courseStyleCss(COURSE_ACCENT) + MENU_CSS

/** postcss.config.js con Autoprefixer (lección 15) */
export const POSTCSS_CONFIG = `import autoprefixer from 'autoprefixer'

export default {
  plugins: [autoprefixer],
}
`

/**
 * package.json del proyecto tal como lo deja npm: devDependencies en orden alfabético
 * y, si se indica, la consulta de Browserslist al final.
 */
export function coursePackageJson(
  devDependencies: Record<string, string>,
  browserslist?: string[],
): string {
  const pkg: Record<string, unknown> = {
    name: PROJECT_NAME,
    version: '0.0.0',
    private: true,
    type: 'module',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    devDependencies: Object.fromEntries(
      Object.entries({ vite: '^8.4.0', ...devDependencies }).sort(([a], [b]) => a.localeCompare(b)),
    ),
  }
  if (browserslist) pkg.browserslist = browserslist
  return `${JSON.stringify(pkg, null, 2)}\n`
}

/** Hoja de Sass de la lección 17, con el color repetido (antes de usar una variable) */
export const SERVICIOS_SCSS = `// Tarjetas de servicios, escritas con Sass
.servicios {
  display: grid;
  gap: 1rem;
  padding: 0;
  list-style: none;

  .servicio {
    padding: 1rem;
    border: 2px solid #c2410c;
    border-radius: 0.5rem;

    h3 {
      margin: 0 0 0.5rem;
      color: #c2410c;
    }

    &:hover {
      background: rgba(#c2410c, 0.1);
    }
  }
}
`

/** La misma hoja con una variable para el color (solución de la lección 17) */
export const SERVICIOS_SCSS_VARIABLE = `// Tarjetas de servicios, escritas con Sass
$acento: #c2410c;

.servicios {
  display: grid;
  gap: 1rem;
  padding: 0;
  list-style: none;

  .servicio {
    padding: 1rem;
    border: 2px solid $acento;
    border-radius: 0.5rem;

    h3 {
      margin: 0 0 0.5rem;
      color: $acento;
    }

    &:hover {
      background: rgba($acento, 0.1);
    }
  }
}
`

/** main.js de la lección 17: carga también la hoja de Sass y pinta los servicios */
export const SERVICIOS_MAIN_JS = `import '../css/style.css'
import '../css/servicios.scss'

document.querySelector('#app').innerHTML = \`
  <h2>Servicios</h2>
  <ul class="servicios">
    <li class="servicio"><h3>Diseño web</h3><p>Páginas claras y rápidas.</p></li>
    <li class="servicio"><h3>Formación</h3><p>Cursos prácticos de Vite.</p></li>
    <li class="servicio"><h3>Publicación</h3><p>Tu web en GitHub Pages.</p></li>
  </ul>
\`
`

/** Regla para la foto de portada (lección 24): ocupa el ancho disponible sin deformarse */
export const PORTADA_CSS = `
.portada {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 0.5rem;
}
`

/** vite.config.js de la lección 25: optimizador de imágenes con JPEG de calidad 75 */
export const VITE_CONFIG_OPTIMIZER = `import { defineConfig } from 'vite'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

export default defineConfig({
  base: '/mi-web/',
  plugins: [ViteImageOptimizer({ jpg: { quality: 75 } })],
})
`

/** vite.config.js de la lección 26: vite-imagetools delante del optimizador */
export const VITE_CONFIG_IMAGETOOLS = `import { defineConfig } from 'vite'
import { imagetools } from 'vite-imagetools'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

export default defineConfig({
  base: '/mi-web/',
  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],
})
`
