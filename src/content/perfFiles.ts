/**
 * Archivos y mediciones de la fase 14, generados por scratch cap14/gen14.mjs a partir de
 * capturas reales (7 dic 2026): vite-plugin-compression2 2.5.4, Lighthouse 13.7.0
 * contra `vite preview` del proyecto del curso (Chrome sin ventana, en este ordenador).
 */

export const VITE_CONFIG_L51 =
  "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\nimport { compression } from 'vite-plugin-compression2'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [\n    injectHTML({ replace: { undefined: 'false' } }),\n    imagetools(),\n    ViteImageOptimizer({ jpg: { quality: 75 } }),\n    compression(),\n  ],\n})\n"

export const PACKAGE_JSON_L51 =
  '{\n  "name": "mi-web",\n  "version": "0.0.0",\n  "private": true,\n  "type": "module",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview",\n    "lint": "eslint .",\n    "format": "prettier --write .",\n    "prepare": "husky"\n  },\n  "devDependencies": {\n    "@eslint/js": "^10.0.1",\n    "autoprefixer": "^10.7.1",\n    "eslint": "^10.16.0",\n    "globals": "^17.15.0",\n    "husky": "^9.1.7",\n    "lint-staged": "^17.7.0",\n    "prettier": "3.10.2",\n    "sharp": "^0.35.6",\n    "svgo": "^4.1.0",\n    "vite": "^8.4.0",\n    "vite-imagetools": "^12.0.2",\n    "vite-plugin-compression2": "^2.5.4",\n    "vite-plugin-html-inject": "^1.2.0",\n    "vite-plugin-image-optimizer": "^2.0.3"\n  },\n  "browserslist": [\n    "defaults",\n    "safari >= 15"\n  ],\n  "lint-staged": {\n    "*.js": "eslint",\n    "*.{js,css,html,json}": "prettier --check"\n  }\n}\n'

export const INDEX_HTML_L53 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Mi web: un proyecto creado paso a paso con Vite." />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" inicio="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_HTML_L53 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Mi web: un proyecto creado paso a paso con Vite." />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load\n          src="src/partials/servicio.html"\n          titulo="Diseño web"\n          texto="Páginas claras y rápidas."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Formación"\n          texto="Cursos prácticos de Vite."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Publicación"\n          texto="Tu web en GitHub Pages."\n        />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const STYLE_CSS_L53 =
  ":root {\n  --color-texto: #1d1b3a;\n  --color-acento: #c2410c;\n  --fondo: #f7f6fb;\n}\n\n* {\n  box-sizing: border-box;\n}\n\nbody {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  line-height: 1.5;\n  color: var(--color-texto);\n  background: var(--fondo);\n}\n\n.cabecera {\n  padding: 2rem 1.5rem;\n  color: #fff;\n  background: var(--color-acento);\n}\n\n.cabecera h1 {\n  margin: 0;\n}\n\n.logo {\n  display: block;\n  margin-bottom: 0.5rem;\n}\n\nmain {\n  max-width: 48rem;\n  margin: 0 auto;\n  padding: 1.5rem;\n}\n\n.pie {\n  padding: 1rem;\n  text-align: center;\n  color: #fff;\n  background: var(--color-texto);\n}\n\n.menu {\n  display: flex;\n  gap: 1rem;\n  margin-top: 1rem;\n  padding: 0.5rem 1rem;\n  border-radius: 0.5rem;\n  background: var(--color-texto);\n  backdrop-filter: blur(8px);\n  user-select: none;\n}\n\n@supports (backdrop-filter: blur(8px)) {\n  .menu {\n    background: rgb(0 0 0 / 0.2);\n  }\n}\n\n.menu a {\n  color: #fff;\n  text-decoration: none;\n}\n\n.portada {\n  display: block;\n  width: 100%;\n  height: auto;\n  border-radius: 0.5rem;\n}\n\n.servicios {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));\n  gap: 1rem;\n  padding: 0;\n  list-style: none;\n}\n\n.servicio {\n  padding: 1rem;\n  border-radius: 0.5rem;\n  background: #fff;\n  box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);\n}\n\n.servicio h3 {\n  margin: 0 0 0.5rem;\n  color: var(--color-acento);\n}\n\n.servicio p {\n  margin: 0;\n}\n\n.menu a[aria-current='page'] {\n  text-decoration: underline;\n  text-underline-offset: 0.25em;\n}\n"

export const MAIN_JS_L54_START =
  "import '../css/style.css'\nimport { saludar, anioActual } from './utilidades.js'\nimport portada from '../assets/images/portada.jpg'\nimport portadaWebp from '../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('./contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n"

export const MAIN_JS_L54 =
  'import \'../css/style.css\'\nimport { saludar, anioActual } from \'./utilidades.js\'\nimport portada from \'../assets/images/portada.jpg\'\nimport portadaWebp from \'../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset\'\n\ndocument.querySelector(\'#app\').innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" fetchpriority="high" />\n  </picture>\n  <h2>${saludar(\'visitante\')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por "development" o "production"\ndocument.querySelector(\'.pie\').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log(\'Estás en desarrollo:\', import.meta.url)\n}\n\ndocument.querySelector(\'a[href="#contacto"]\').addEventListener(\'click\', async () => {\n  const { mostrarContacto } = await import(\'./contacto.js\')\n  mostrarContacto(document.querySelector(\'#app\'))\n})\n'

export const LIGHTHOUSE_VERSION = '13.7.0'

export type LighthouseCategory =
  'performance' | 'accessibility' | 'best-practices' | 'seo' | 'agentic-browsing'
export interface LighthouseMetric {
  value: string
  score: number
}
export interface LighthouseRun {
  scores: Record<LighthouseCategory, number>
  metrics: Record<'fcp' | 'lcp' | 'tbt' | 'cls' | 'si', LighthouseMetric>
  /** Auditorías que no pasan (id de Lighthouse) */
  failing: string[]
  fetchTime: string
}

/**
 * Ejecuciones reales. base: final de la 52; meta: con meta description; contrastonly: solo el
 * contraste; contrast: las dos (final de la 53); nodims y nodims2: dos ejecuciones sin width ni
 * height en la portada (inicio de la 54); fetchprio: final de la 54.
 */
export const LIGHTHOUSE_RUNS: Record<string, Record<'mobile' | 'desktop', LighthouseRun>> = {
  base: {
    mobile: {
      scores: {
        performance: 100,
        accessibility: 94,
        'best-practices': 100,
        seo: 91,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.8 s',
          score: 1,
        },
      },
      failing: [
        'color-contrast',
        'meta-description',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:28:35.258Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 94,
        'best-practices': 100,
        seo: 91,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'color-contrast',
        'meta-description',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:28:50.211Z',
    },
  },
  meta: {
    mobile: {
      scores: {
        performance: 100,
        accessibility: 94,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '20 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.9 s',
          score: 1,
        },
      },
      failing: [
        'max-potential-fid',
        'color-contrast',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:30:02.822Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 94,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'color-contrast',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:30:17.517Z',
    },
  },
  contrastonly: {
    mobile: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 91,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.8 s',
          score: 1,
        },
      },
      failing: [
        'meta-description',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:31:28.892Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 91,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0.046',
          score: 0.99,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'cumulative-layout-shift',
        'meta-description',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:31:43.677Z',
    },
  },
  contrast: {
    mobile: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.8 s',
          score: 1,
        },
      },
      failing: [
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:30:45.019Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:30:59.748Z',
    },
  },
  nodims: {
    mobile: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.8 s',
          score: 1,
        },
      },
      failing: [
        'unsized-images',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:32:13.746Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'unsized-images',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:32:28.482Z',
    },
  },
  nodims2: {
    mobile: {
      scores: {
        performance: 99,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 99,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0.066',
          score: 0.97,
        },
        si: {
          value: '0.8 s',
          score: 1,
        },
      },
      failing: [
        'cumulative-layout-shift',
        'unsized-images',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:32:52.397Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'unsized-images',
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:33:07.043Z',
    },
  },
  fetchprio: {
    mobile: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.8 s',
          score: 1,
        },
        lcp: {
          value: '1.1 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.8 s',
          score: 1,
        },
      },
      failing: [
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:33:44.259Z',
    },
    desktop: {
      scores: {
        performance: 100,
        accessibility: 100,
        'best-practices': 100,
        seo: 100,
        'agentic-browsing': 100,
      },
      metrics: {
        fcp: {
          value: '0.2 s',
          score: 1,
        },
        lcp: {
          value: '0.3 s',
          score: 1,
        },
        tbt: {
          value: '0 ms',
          score: 1,
        },
        cls: {
          value: '0',
          score: 1,
        },
        si: {
          value: '0.3 s',
          score: 1,
        },
      },
      failing: [
        'lcp-discovery-insight',
        'network-dependency-tree-insight',
        'render-blocking-insight',
      ],
      fetchTime: '2026-12-07T16:33:58.949Z',
    },
  },
}

/** Detalle real del fallo de contraste en el proyecto del curso */
export const CONTRAST_FAILURE =
  'Element has insufficient color contrast of 4.05 (foreground color: #ffffff, background color: #cb5e30, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1'

/** Lista real de «LCP request discovery» al final de la 54 */
export const LCP_DISCOVERY = {
  priorityHinted: true,
  requestDiscoverable: false,
  eagerlyLoaded: true,
}
