/**
 * Archivos del proyecto final (fase 15), idénticos a los de los builds reales capturados.
 * Generado a partir de los estados usados en la captura; no editar a mano.
 */
export const CONTACTO_HTML =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Contacto · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" contacto="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/pagina-contacto.js"></script>\n  </body>\n</html>\n'

export const CABECERA_L55 =
  '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./" aria-current="{=$inicio}">Inicio</a>\n    <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>\n    <a href="contacto.html" aria-current="{=$contacto}">Contacto</a>\n  </nav>\n</header>\n'

export const VITE_CONFIG_L55 =
  "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html', 'contacto.html'],\n  plugins: [injectHTML({ replace: { undefined: 'false' } }), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n"

export const INDEX_L58 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Mi web: un proyecto hecho con Vite paso a paso, desde la primera página hasta la publicación." />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" inicio="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n'

export const SERVICIOS_L58 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Servicios de Mi web: diseño web, formación en Vite y publicación en GitHub Pages." />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n'

export const CONTACTO_L58 =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Escríbenos desde el formulario de contacto de Mi web." />\n    <title>Contacto · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" contacto="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/pagina-contacto.js"></script>\n  </body>\n</html>\n'

export const NOT_FOUND_HTML =
  '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Página no encontrada · Mi web</title>\n  </head>\n  <body>\n    <h1>Página no encontrada</h1>\n    <p>La dirección no existe o ha cambiado.</p>\n    <p><a href="/mi-web/">Volver a la portada</a></p>\n  </body>\n</html>\n'

export const DESCRIPTIONS: Record<string, string> = {
  'index.html':
    'Mi web: un proyecto hecho con Vite paso a paso, desde la primera página hasta la publicación.',
  'servicios.html':
    'Servicios de Mi web: diseño web, formación en Vite y publicación en GitHub Pages.',
  'contacto.html': 'Escríbenos desde el formulario de contacto de Mi web.',
}
