/**
 * Archivos del proyecto del curso en la fase 12 (includes y varias páginas).
 * Son los mismos con los que se hicieron los builds reales de Vite 8.4.1 (6 dic 2026):
 * src/content/pagesJsBuilds.ts y src/lessons/phase-12.real.json.
 * Generado a partir de esos builds; no editar a mano.
 */

export const INDEX_L40_START =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <header class="cabecera">\n      <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n      <h1>Mi web</h1>\n      <p>Aprendiendo Vite paso a paso</p>\n      <nav class="menu" aria-label="Principal">\n        <a href="#inicio">Inicio</a>\n        <a href="#contacto">Contacto</a>\n      </nav>\n    </header>\n    <main id="app"></main>\n    <footer class="pie">Hecho con Vite</footer>\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_L40_START =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <header class="cabecera">\n      <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n      <h1>Mi web</h1>\n      <p>Aprendiendo Vite paso a paso</p>\n      <nav class="menu" aria-label="Principal">\n        <a href="#inicio">Inicio</a>\n        <a href="#contacto">Contacto</a>\n      </nav>\n    </header>\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <li>Diseño web: páginas claras y rápidas.</li>\n        <li>Formación: cursos prácticos de Vite.</li>\n        <li>Publicación: tu web en GitHub Pages.</li>\n      </ul>\n    </main>\n    <footer class="pie">Hecho con Vite</footer>\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const INDEX_L40 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <header class="cabecera">\n      <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n      <h1>Mi web</h1>\n      <p>Aprendiendo Vite paso a paso</p>\n      <nav class="menu" aria-label="Principal">\n        <a href="./">Inicio</a>\n        <a href="servicios.html">Servicios</a>\n        <a href="#contacto">Contacto</a>\n      </nav>\n    </header>\n    <main id="app"></main>\n    <footer class="pie">Hecho con Vite</footer>\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_L40 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <header class="cabecera">\n      <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n      <h1>Mi web</h1>\n      <p>Aprendiendo Vite paso a paso</p>\n      <nav class="menu" aria-label="Principal">\n        <a href="./">Inicio</a>\n        <a href="servicios.html">Servicios</a>\n        <a href="#contacto">Contacto</a>\n      </nav>\n    </header>\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <li>Diseño web: páginas claras y rápidas.</li>\n        <li>Formación: cursos prácticos de Vite.</li>\n        <li>Publicación: tu web en GitHub Pages.</li>\n      </ul>\n    </main>\n    <footer class="pie">Hecho con Vite</footer>\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const VITE_CONFIG_INJECT =
  "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  plugins: [injectHTML(), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const INDEX_L41 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_L41 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <li>Diseño web: páginas claras y rápidas.</li>\n        <li>Formación: cursos prácticos de Vite.</li>\n        <li>Publicación: tu web en GitHub Pages.</li>\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const CABECERA_PARTIAL =
  '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./">Inicio</a>\n    <a href="servicios.html">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n'

export const PIE_PARTIAL = '<footer class="pie">Hecho con Vite</footer>\n'

export const SERVICIO_PARTIAL =
  '<li class="servicio">\n  <h3>{=$titulo}</h3>\n  <p>{=$texto}</p>\n</li>\n'

export const SERVICIOS_L42 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_CSS =
  '\n.servicios {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));\n  gap: 1rem;\n  padding: 0;\n  list-style: none;\n}\n\n.servicio {\n  padding: 1rem;\n  border-radius: 0.5rem;\n  background: #fff;\n  box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);\n}\n\n.servicio h3 {\n  margin: 0 0 0.5rem;\n  color: var(--color-acento);\n}\n\n.servicio p {\n  margin: 0;\n}\n'

export const VITE_CONFIG_INPUT =
  "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [injectHTML(), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const VITE_CONFIG_INPUT_OBJECT =
  "import { resolve } from 'node:path'\nimport { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: {\n    main: resolve(import.meta.dirname, 'index.html'),\n    servicios: resolve(import.meta.dirname, 'servicios.html'),\n  },\n  plugins: [injectHTML(), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const VITE_CONFIG_FOLDER =
  "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios/index.html'],\n  plugins: [injectHTML(), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const CABECERA_BASE_URL =
  '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="%BASE_URL%">Inicio</a>\n    <a href="%BASE_URL%servicios/">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n'

export const INDEX_L45 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" inicio="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_L45 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const CABECERA_CURRENT =
  '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./" aria-current="{=$inicio}">Inicio</a>\n    <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n'

export const CURRENT_CSS =
  '\n.menu a[aria-current="page"] {\n  text-decoration: underline;\n  text-underline-offset: 0.25em;\n}\n'

export const VITE_CONFIG_CURRENT =
  "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [injectHTML({ replace: { undefined: 'false' } }), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"
