/**
 * Fase 10 (plugins). Generado con capturas reales de Vite 8.4.1 (7 dic 2026) a partir del
 * proyecto del final de la lección 32: no editar a mano.
 */

export const VITE_CONFIG_L33 =
  "import { fileURLToPath, URL } from 'node:url'\nimport { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\n// Un plugin propio: escribe en la terminal cuándo empieza y cuándo acaba el build\nfunction aviso() {\n  return {\n    name: 'aviso',\n    buildStart() {\n      console.log('Empieza el build')\n    },\n    closeBundle() {\n      console.log('dist/ está listo')\n    },\n  }\n}\n\nexport default defineConfig(({ command }) => ({\n  // En desarrollo, la web en la raíz; al construir, en /mi-web/ para GitHub Pages\n  base: command === 'build' ? '/mi-web/' : '/',\n  resolve: {\n    alias: {\n      '@': fileURLToPath(new URL('./src', import.meta.url)),\n    },\n  },\n  server: {\n    port: 3000,\n    proxy: {\n      '/api': 'http://localhost:3001',\n    },\n  },\n  plugins: [imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } }), aviso()],\n}))\n"

export const VITE_CONFIG_L35 =
  "import { fileURLToPath, URL } from 'node:url'\nimport { defineConfig } from 'vite'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\nimport { visualizer } from 'rollup-plugin-visualizer'\n\n// Un plugin propio: escribe en la terminal cuándo empieza y cuándo acaba el build\nfunction aviso() {\n  return {\n    name: 'aviso',\n    buildStart() {\n      console.log('Empieza el build')\n    },\n    closeBundle() {\n      console.log('dist/ está listo')\n    },\n  }\n}\n\nexport default defineConfig(({ command }) => ({\n  // En desarrollo, la web en la raíz; al construir, en /mi-web/ para GitHub Pages\n  base: command === 'build' ? '/mi-web/' : '/',\n  resolve: {\n    alias: {\n      '@': fileURLToPath(new URL('./src', import.meta.url)),\n    },\n  },\n  server: {\n    port: 3000,\n    proxy: {\n      '/api': 'http://localhost:3001',\n    },\n  },\n  plugins: [\n    imagetools(),\n    ViteImageOptimizer({ jpg: { quality: 75 } }),\n    aviso(),\n    // Crea stats.html con el mapa del bundle en cada build\n    visualizer(),\n  ],\n}))\n"

/** npm run build con un plugin que escribe en cada hook (Vite 8.4.1) */
export const BUILD_HOOK_LOG: string[] = [
  '[registro] config',
  '[registro] configResolved build production',
  'vite v8.4.1 building client environment for production...',
  '[registro] options',
  '[registro] buildStart',
  'transforming...',
  '[registro] load src/js/main.js',
  '[registro] transform src/js/main.js',
  '[registro] load src/js/contacto.js',
  '[registro] load src/js/utilidades.js',
  '[registro] transform src/js/contacto.js',
  '[registro] transform src/js/utilidades.js',
  '[registro] load src/css/style.css',
  '[registro] transform src/assets/images/portada.jpg',
  '[registro] transform src/css/style.css',
  '[registro] transform src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset',
  '[registro] buildEnd',
  '✓ 10 modules transformed.',
  '[registro] renderStart',
  '[registro] renderChunk assets/index-!~{000}~.js',
  '[registro] renderChunk assets/contacto-!~{001}~.js',
  'rendering chunks...',
  '[registro] generateBundle 8 archivos',
  '[registro] transformIndexHtml',
  '[registro] writeBundle',
  'computing gzip size...',
  'dist/index.html                     0.88 kB │ gzip: 0.47 kB',
  'dist/assets/logo-CnbgvyuK.png       2.13 kB',
  'dist/assets/portada-BcBq6zAy.webp   2.88 kB',
  'dist/assets/portada-DInWpv4J.webp   7.09 kB',
  'dist/assets/portada-BiMl5oQV.webp  54.69 kB',
  'dist/assets/portada-CV8ugIAY.jpg   75.95 kB',
  'dist/assets/index-89ELDqso.css      0.89 kB │ gzip: 0.42 kB',
  'dist/assets/contacto-BntJDynd.js    0.23 kB │ gzip: 0.18 kB',
  'dist/assets/index-Dxhc9riE.js       3.34 kB │ gzip: 1.63 kB',
  '',
  '✓ built in 1.35s',
  '[registro] closeBundle',
  '',
  '✨ [vite-plugin-image-optimizer] - optimized images successfully: ',
  'dist/assets/logo-CnbgvyuK.png      -66%     6.07 kB ⭢  2.09 kB',
  'dist/assets/portada-CV8ugIAY.jpg   -71%     253.95 kB ⭢  74.18 kB',
  'dist/assets/portada-BcBq6zAy.webp  +808%     skipped original: 2.82 kB <= optimized: 25.62 kB',
  'dist/assets/portada-DInWpv4J.webp  +711%     skipped original: 6.93 kB <= optimized: 56.22 kB',
  'dist/assets/portada-BiMl5oQV.webp  +1113%    skipped original: 53.41 kB <= optimized: 648.34 kB',
  'dist/favicon.svg                   -1%      9.30 kB ⭢  9.30 kB',
  '',
  '💰 total savings = 183.75kB/269.32kB ≈ 68%',
]

/** npm run dev con el mismo plugin y, después, peticiones de la página y sus módulos */
export const DEV_HOOK_LOG: string[] = [
  '[registro] config',
  '[registro] configResolved serve development',
  '[registro] options',
  '[registro] options',
  '[registro] configureServer',
  '[registro] buildStart',
  '',
  '  VITE v8.4.1  ready in 809 ms',
  '',
  '  ➜  Local:   http://localhost:3000/',
  '  ➜  Network: use --host to expose',
  '',
  '--- peticiones ---',
  '[registro] transformIndexHtml',
  '[registro] load src/js/main.js',
  '[registro] transform src/js/main.js',
  '[registro] load src/css/style.css',
  '[registro] load src/js/utilidades.js',
  '[registro] transform src/assets/images/portada.jpg',
  '[registro] transform src/js/utilidades.js',
  '[registro] transform src/css/style.css',
  '[registro] transform src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset',
]

/** Hooks que tienen los plugins del curso (vite-imagetools 12, image-optimizer 2, html-inject 1.2) */
export const PROJECT_PLUGIN_HOOKS: {
  pkg: string
  name: string
  enforce?: 'pre' | 'post'
  apply?: 'build' | 'serve'
  hooks: string[]
}[] = [
  {
    pkg: 'vite-imagetools',
    name: 'imagetools',
    enforce: 'pre',
    hooks: ['configResolved', 'configureServer', 'load', 'buildEnd'],
  },
  {
    pkg: 'vite-plugin-image-optimizer',
    name: 'vite-plugin-image-optimizer',
    enforce: 'post',
    apply: 'build',
    hooks: ['configResolved', 'generateBundle', 'closeBundle'],
  },
  {
    pkg: 'vite-plugin-html-inject',
    name: 'vite-plugin-html-inject',
    hooks: ['configResolved', 'transformIndexHtml'],
  },
]

/** npm run build con @vitejs/plugin-legacy 8.2.4 (legacy() sin opciones) */
export const LEGACY_BUILD_LOG: string[] = [
  'vite v8.4.1 building client environment for production...',
  'transforming...',
  '✓ 10 modules transformed.',
  'rendering chunks...',
  'computing gzip size...',
  'dist/assets/contacto-legacy-DYFZ4o4P.js    0.31 kB │ gzip:  0.23 kB',
  'dist/assets/index-legacy-BGkgDoQZ.js       2.91 kB │ gzip:  1.49 kB',
  'dist/assets/polyfills-legacy-CPB_7m8-.js  32.08 kB │ gzip: 11.33 kB',
  '',
  'transforming...',
  '✓ 10 modules transformed.',
  'rendering chunks...',
  'computing gzip size...',
  'dist/assets/logo-CnbgvyuK.png       2.13 kB',
  'dist/index.html                     2.23 kB │ gzip: 1.03 kB',
  'dist/assets/portada-BcBq6zAy.webp   2.88 kB',
  'dist/assets/portada-DInWpv4J.webp   7.09 kB',
  'dist/assets/portada-BiMl5oQV.webp  54.69 kB',
  'dist/assets/portada-CV8ugIAY.jpg   75.95 kB',
  'dist/assets/index-D5zG_1pe.css      0.80 kB │ gzip: 0.40 kB',
  'dist/assets/contacto-BntJDynd.js    0.23 kB │ gzip: 0.18 kB',
  'dist/assets/index-DDAlJKrF.js       3.58 kB │ gzip: 1.74 kB',
  '',
  '✓ built in 2.54s',
  '',
  '✨ [vite-plugin-image-optimizer] - optimized images successfully: ',
  'dist/assets/logo-CnbgvyuK.png      -66%     6.07 kB ⭢  2.09 kB',
  'dist/assets/portada-CV8ugIAY.jpg   -71%     253.95 kB ⭢  74.18 kB',
  'dist/assets/portada-BcBq6zAy.webp  +808%     skipped original: 2.82 kB <= optimized: 25.62 kB',
  'dist/assets/portada-DInWpv4J.webp  +711%     skipped original: 6.93 kB <= optimized: 56.22 kB',
  'dist/assets/portada-BiMl5oQV.webp  +1113%    skipped original: 53.41 kB <= optimized: 648.34 kB',
  'dist/favicon.svg                   -1%      9.30 kB ⭢  9.30 kB',
  '',
  '💰 total savings = 183.75kB/269.32kB ≈ 68%',
]

/** npm run build del mismo proyecto sin plugin-legacy */
export const MODERN_BUILD_LOG: string[] = [
  'vite v8.4.1 building client environment for production...',
  'transforming...',
  '✓ 10 modules transformed.',
  'rendering chunks...',
  'computing gzip size...',
  'dist/index.html                     0.88 kB │ gzip: 0.47 kB',
  'dist/assets/logo-CnbgvyuK.png       2.13 kB',
  'dist/assets/portada-BcBq6zAy.webp   2.88 kB',
  'dist/assets/portada-DInWpv4J.webp   7.09 kB',
  'dist/assets/portada-BiMl5oQV.webp  54.69 kB',
  'dist/assets/portada-CV8ugIAY.jpg   75.95 kB',
  'dist/assets/index-89ELDqso.css      0.89 kB │ gzip: 0.42 kB',
  'dist/assets/contacto-BntJDynd.js    0.23 kB │ gzip: 0.18 kB',
  'dist/assets/index-Dxhc9riE.js       3.34 kB │ gzip: 1.63 kB',
  '',
  '✓ built in 1.43s',
  '',
  '✨ [vite-plugin-image-optimizer] - optimized images successfully: ',
  'dist/assets/logo-CnbgvyuK.png      -66%     6.07 kB ⭢  2.09 kB',
  'dist/assets/portada-CV8ugIAY.jpg   -71%     253.95 kB ⭢  74.18 kB',
  'dist/assets/portada-BcBq6zAy.webp  +808%     skipped original: 2.82 kB <= optimized: 25.62 kB',
  'dist/assets/portada-DInWpv4J.webp  +711%     skipped original: 6.93 kB <= optimized: 56.22 kB',
  'dist/assets/portada-BiMl5oQV.webp  +1113%    skipped original: 53.41 kB <= optimized: 648.34 kB',
  'dist/favicon.svg                   -1%      9.30 kB ⭢  9.30 kB',
  '',
  '💰 total savings = 183.75kB/269.32kB ≈ 68%',
]

/** dist/index.html con plugin-legacy */
export const LEGACY_INDEX_HTML =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/mi-web/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Mi web</title>\n    <script type="module" crossorigin src="/mi-web/assets/index-DDAlJKrF.js"></script>\n    <link rel="stylesheet" crossorigin href="/mi-web/assets/index-D5zG_1pe.css">\n    <script type="module">import\'data:text/javascript,if(!import.meta.resolve)throw Error("import.meta.resolve not supported")\';import.meta.url;import("_").catch(()=>1);(async function*(){})().next();window.__vite_is_modern_browser=true</script>\n    <script type="module">!function(){if(window.__vite_is_modern_browser)return;console.warn("vite: loading legacy chunks, syntax error above and the same error below should be ignored");var e=document.getElementById("vite-legacy-polyfill"),n=document.createElement("script");n.src=e.src,n.onload=function(){System.import(document.getElementById(\'vite-legacy-entry\').getAttribute(\'data-src\'))},document.body.appendChild(n)}();</script>\n  </head>\n  <body>\n    <header class="cabecera">\n      <img class="logo" src="/mi-web/assets/logo-CnbgvyuK.png" alt="Logo de Mi web" width="64" height="64" />\n      <h1>Mi web</h1>\n      <p>Aprendiendo Vite paso a paso</p>\n      <nav class="menu" aria-label="Principal">\n        <a href="#inicio">Inicio</a>\n        <a href="#contacto">Contacto</a>\n      </nav>\n    </header>\n    <main id="app"></main>\n    <footer class="pie">Hecho con Vite</footer>\n    <script nomodule>!function(){var e=document,t=e.createElement("script");if(!("noModule"in t)&&"onbeforeload"in t){var n=!1;e.addEventListener("beforeload",(function(e){if(e.target===t)n=!0;else if(!e.target.hasAttribute("nomodule")||!n)return;e.preventDefault()}),!0),t.type="module",t.src=".",e.head.appendChild(t),t.remove()}}();</script>\n    <script nomodule crossorigin id="vite-legacy-polyfill" src="/mi-web/assets/polyfills-legacy-CPB_7m8-.js"></script>\n    <script nomodule crossorigin id="vite-legacy-entry" data-src="/mi-web/assets/index-legacy-BGkgDoQZ.js">System.import(document.getElementById(\'vite-legacy-entry\').getAttribute(\'data-src\'))</script>\n  </body>\n</html>\n'

export interface BundleModule {
  id: string
  /** Bytes del código que queda tras el tree shaking, antes de minificar */
  rendered: number
  gzip: number
}

export interface BundleChunk {
  file: string
  /** Peso real del archivo en dist/ (informe de vite build) */
  kB: number
  gzipKB: number
  modules: BundleModule[]
}

export interface BundleData {
  /** «✓ N modules transformed.» */
  transformed: number
  chunks: BundleChunk[]
}

/**
 * Datos de rollup-plugin-visualizer 7.3.0 (template raw-data, gzipSize) en tres builds
 * reales: el proyecto, y el mismo con debounce de lodash o de lodash-es (4.18.1).
 */
export const BUNDLE_STATS: Record<'proyecto' | 'lodash' | 'lodashEs', BundleData> = {
  proyecto: {
    transformed: 10,
    chunks: [
      {
        file: 'assets/index-Dxhc9riE.js',
        kB: 3.34,
        gzipKB: 1.63,
        modules: [
          {
            id: 'vite/modulepreload-polyfill.js',
            rendered: 1185,
            gzip: 520,
          },
          {
            id: 'src/css/style.css',
            rendered: 0,
            gzip: 0,
          },
          {
            id: 'src/js/utilidades.js',
            rendered: 158,
            gzip: 149,
          },
          {
            id: 'src/assets/images/portada.jpg',
            rendered: 96,
            gzip: 97,
          },
          {
            id: 'src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset',
            rendered: 230,
            gzip: 208,
          },
          {
            id: 'vite/preload-helper.js',
            rendered: 3531,
            gzip: 1337,
          },
          {
            id: 'src/js/main.js',
            rendered: 892,
            gzip: 565,
          },
          {
            id: 'index.html',
            rendered: 0,
            gzip: 0,
          },
        ],
      },
      {
        file: 'assets/contacto-BntJDynd.js',
        kB: 0.23,
        gzipKB: 0.18,
        modules: [
          {
            id: 'src/js/contacto.js',
            rendered: 263,
            gzip: 197,
          },
        ],
      },
    ],
  },
  lodash: {
    transformed: 11,
    chunks: [
      {
        file: 'assets/index-Cp_M43u6.js',
        kB: 74.13,
        gzipKB: 27.27,
        modules: [
          {
            id: 'rolldown/runtime.js',
            rendered: 1139,
            gzip: 529,
          },
          {
            id: 'vite/modulepreload-polyfill.js',
            rendered: 1185,
            gzip: 520,
          },
          {
            id: 'src/css/style.css',
            rendered: 0,
            gzip: 0,
          },
          {
            id: 'src/js/utilidades.js',
            rendered: 158,
            gzip: 149,
          },
          {
            id: 'lodash/lodash.js',
            rendered: 181486,
            gzip: 39186,
          },
          {
            id: 'src/assets/images/portada.jpg',
            rendered: 162,
            gzip: 152,
          },
          {
            id: 'src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset',
            rendered: 230,
            gzip: 208,
          },
          {
            id: 'vite/preload-helper.js',
            rendered: 3531,
            gzip: 1337,
          },
          {
            id: 'src/js/main.js',
            rendered: 1040,
            gzip: 632,
          },
          {
            id: 'index.html',
            rendered: 0,
            gzip: 0,
          },
        ],
      },
      {
        file: 'assets/contacto-BntJDynd.js',
        kB: 0.23,
        gzipKB: 0.18,
        modules: [
          {
            id: 'src/js/contacto.js',
            rendered: 263,
            gzip: 197,
          },
        ],
      },
    ],
  },
  lodashEs: {
    transformed: 650,
    chunks: [
      {
        file: 'assets/index-CXSWaoUy.js',
        kB: 5.65,
        gzipKB: 2.63,
        modules: [
          {
            id: 'vite/modulepreload-polyfill.js',
            rendered: 1185,
            gzip: 520,
          },
          {
            id: 'src/css/style.css',
            rendered: 0,
            gzip: 0,
          },
          {
            id: 'src/js/utilidades.js',
            rendered: 158,
            gzip: 149,
          },
          {
            id: 'lodash-es/_freeGlobal.js',
            rendered: 133,
            gzip: 109,
          },
          {
            id: 'lodash-es/_root.js',
            rendered: 181,
            gzip: 150,
          },
          {
            id: 'lodash-es/_Symbol.js',
            rendered: 63,
            gzip: 74,
          },
          {
            id: 'lodash-es/_getRawTag.js',
            rendered: 608,
            gzip: 305,
          },
          {
            id: 'lodash-es/_objectToString.js',
            rendered: 176,
            gzip: 135,
          },
          {
            id: 'lodash-es/_baseGetTag.js',
            rendered: 375,
            gzip: 224,
          },
          {
            id: 'lodash-es/isObjectLike.js',
            rendered: 126,
            gzip: 124,
          },
          {
            id: 'lodash-es/isSymbol.js',
            rendered: 193,
            gzip: 162,
          },
          {
            id: 'lodash-es/_trimmedEndIndex.js',
            rendered: 212,
            gzip: 170,
          },
          {
            id: 'lodash-es/_baseTrim.js',
            rendered: 192,
            gzip: 164,
          },
          {
            id: 'lodash-es/isObject.js',
            rendered: 160,
            gzip: 140,
          },
          {
            id: 'lodash-es/toNumber.js',
            rendered: 708,
            gzip: 362,
          },
          {
            id: 'lodash-es/now.js',
            rendered: 84,
            gzip: 101,
          },
          {
            id: 'lodash-es/debounce.js',
            rendered: 2574,
            gzip: 821,
          },
          {
            id: 'src/assets/images/portada.jpg',
            rendered: 96,
            gzip: 97,
          },
          {
            id: 'src/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset',
            rendered: 230,
            gzip: 208,
          },
          {
            id: 'vite/preload-helper.js',
            rendered: 3531,
            gzip: 1337,
          },
          {
            id: 'src/js/main.js',
            rendered: 1022,
            gzip: 624,
          },
          {
            id: 'index.html',
            rendered: 0,
            gzip: 0,
          },
        ],
      },
      {
        file: 'assets/contacto-BntJDynd.js',
        kB: 0.23,
        gzipKB: 0.18,
        modules: [
          {
            id: 'src/js/contacto.js',
            rendered: 263,
            gzip: 197,
          },
        ],
      },
    ],
  },
}

/** main.js con debounce (el ejemplo de lodash de la lección 36) */
export const MAIN_JS_LODASH =
  "import '@/css/style.css'\nimport { saludar, anioActual, formatearPrecio } from '@/js/utilidades.js'\nimport debounce from 'lodash'\nimport portada from '@/assets/images/portada.jpg'\nimport portadaWebp from '@/assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" width=\"1600\" height=\"900\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} ${import.meta.env.VITE_NOMBRE_WEB} · ${import.meta.env.MODE}`\n\n// Sin el prefijo VITE_, Vite no la expone: vale undefined\nconsole.log('Clave:', import.meta.env.CLAVE_SECRETA)\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('@/js/contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n\n// Guarda el ancho de la ventana como mucho una vez cada 200 ms\nwindow.addEventListener('resize', debounce(() => {\n  document.documentElement.dataset.ancho = String(window.innerWidth)\n}, 200))\n"
