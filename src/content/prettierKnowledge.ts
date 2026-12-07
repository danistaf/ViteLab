/**
 * Base de conocimiento de Prettier 3.10.2: generada por scratchpad/cap13/kb13.mjs
 * formateando con Prettier real los archivos de las lecciones 45 a 58, con las opciones por
 * defecto y con las del curso. No editar a mano.
 */
export const PRETTIER_CHANGED: {
  options: string
  parser: string
  input: string
  output: string
}[] = [
  {
    options: 'default',
    parser: 'babel',
    input:
      "import '../css/style.css'\nimport { saludar, anioActual, formatearPrecio } from './utilidades.js'\nimport portada from '../assets/images/portada.jpg'\nimport portadaWebp from '../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" width=\"1600\" height=\"900\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('./contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n",
    output:
      'import "../css/style.css";\nimport { saludar, anioActual, formatearPrecio } from "./utilidades.js";\nimport portada from "../assets/images/portada.jpg";\nimport portadaWebp from "../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset";\n\ndocument.querySelector("#app").innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${saludar("visitante")}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`;\n\n// Vite sustituye import.meta.env.MODE por "development" o "production"\ndocument.querySelector(".pie").textContent =\n  `© ${anioActual()} Mi web · ${import.meta.env.MODE}`;\n\nif (import.meta.env.DEV) {\n  console.log("Estás en desarrollo:", import.meta.url);\n}\n\ndocument\n  .querySelector(\'a[href="#contacto"]\')\n  .addEventListener("click", async () => {\n    const { mostrarContacto } = await import("./contacto.js");\n    mostrarContacto(document.querySelector("#app"));\n  });\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [injectHTML(), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n",
    output:
      'import { defineConfig } from "vite";\nimport injectHTML from "vite-plugin-html-inject";\nimport { imagetools } from "vite-imagetools";\nimport { ViteImageOptimizer } from "vite-plugin-image-optimizer";\n\nexport default defineConfig({\n  base: "/mi-web/",\n  input: ["index.html", "servicios.html"],\n  plugins: [\n    injectHTML(),\n    imagetools(),\n    ViteImageOptimizer({ jpg: { quality: 75 } }),\n  ],\n});\n',
  },
  {
    options: 'default',
    parser: 'yaml',
    input:
      "# Simple workflow for deploying static content to GitHub Pages\nname: Deploy static content to Pages\n\non:\n  # Runs on pushes targeting the default branch\n  push:\n    branches: ['main']\n\n  # Allows you to run this workflow manually from the Actions tab\n  workflow_dispatch:\n\n# Sets the GITHUB_TOKEN permissions to allow deployment to GitHub Pages\npermissions:\n  contents: read\n  pages: write\n  id-token: write\n\n# Allow one concurrent deployment\nconcurrency:\n  group: 'pages'\n  cancel-in-progress: true\n\njobs:\n  # Single deploy job since we're just deploying\n  deploy:\n    environment:\n      name: github-pages\n      url: ${{ steps.deployment.outputs.page_url }}\n    runs-on: ubuntu-latest\n    steps:\n      - name: Checkout\n        uses: actions/checkout@v7\n      - name: Set up Node\n        uses: actions/setup-node@v7\n        with:\n          node-version: lts/*\n          cache: 'npm'\n      - name: Install dependencies\n        run: npm ci\n      - name: Build\n        run: npm run build\n      - name: Setup Pages\n        uses: actions/configure-pages@v6\n      - name: Upload artifact\n        uses: actions/upload-pages-artifact@v5\n        with:\n          # Upload dist folder\n          path: './dist'\n      - name: Deploy to GitHub Pages\n        id: deployment\n        uses: actions/deploy-pages@v5\n",
    output:
      '# Simple workflow for deploying static content to GitHub Pages\nname: Deploy static content to Pages\n\non:\n  # Runs on pushes targeting the default branch\n  push:\n    branches: ["main"]\n\n  # Allows you to run this workflow manually from the Actions tab\n  workflow_dispatch:\n\n# Sets the GITHUB_TOKEN permissions to allow deployment to GitHub Pages\npermissions:\n  contents: read\n  pages: write\n  id-token: write\n\n# Allow one concurrent deployment\nconcurrency:\n  group: "pages"\n  cancel-in-progress: true\n\njobs:\n  # Single deploy job since we\'re just deploying\n  deploy:\n    environment:\n      name: github-pages\n      url: ${{ steps.deployment.outputs.page_url }}\n    runs-on: ubuntu-latest\n    steps:\n      - name: Checkout\n        uses: actions/checkout@v7\n      - name: Set up Node\n        uses: actions/setup-node@v7\n        with:\n          node-version: lts/*\n          cache: "npm"\n      - name: Install dependencies\n        run: npm ci\n      - name: Build\n        run: npm run build\n      - name: Setup Pages\n        uses: actions/configure-pages@v6\n      - name: Upload artifact\n        uses: actions/upload-pages-artifact@v5\n        with:\n          # Upload dist folder\n          path: "./dist"\n      - name: Deploy to GitHub Pages\n        id: deployment\n        uses: actions/deploy-pages@v5\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import autoprefixer from 'autoprefixer'\n\nexport default {\n  plugins: [autoprefixer],\n}\n",
    output:
      'import autoprefixer from "autoprefixer";\n\nexport default {\n  plugins: [autoprefixer],\n};\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "// Funciones reutilizables del proyecto\n\n/** Saludo para la portada */\nexport function saludar(nombre) {\n  return `Hola, ${nombre}`\n}\n\n/** Año actual, para el pie de página */\nexport function anioActual() {\n  return new Date().getFullYear()\n}\n\n/** Precio con formato español: 49 → «49,00 €» */\nexport function formatearPrecio(euros) {\n  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(euros)\n}\n",
    output:
      '// Funciones reutilizables del proyecto\n\n/** Saludo para la portada */\nexport function saludar(nombre) {\n  return `Hola, ${nombre}`;\n}\n\n/** Año actual, para el pie de página */\nexport function anioActual() {\n  return new Date().getFullYear();\n}\n\n/** Precio con formato español: 49 → «49,00 €» */\nexport function formatearPrecio(euros) {\n  return new Intl.NumberFormat("es-ES", {\n    style: "currency",\n    currency: "EUR",\n  }).format(euros);\n}\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      '// Formulario de contacto: se descarga solo cuando hace falta\nexport function mostrarContacto(contenedor) {\n  contenedor.innerHTML = `\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `\n}\n',
    output:
      '// Formulario de contacto: se descarga solo cuando hace falta\nexport function mostrarContacto(contenedor) {\n  contenedor.innerHTML = `\n    <h2>Contacto</h2>\n    <form class="contacto">\n      <label>Tu correo <input type="email" required /></label>\n      <button type="submit">Enviar</button>\n    </form>\n  `;\n}\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
    output:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load\n          src="src/partials/servicio.html"\n          titulo="Diseño web"\n          texto="Páginas claras y rápidas."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Formación"\n          texto="Cursos prácticos de Vite."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Publicación"\n          texto="Tu web en GitHub Pages."\n        />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import '../css/style.css'\nimport { anioActual } from './utilidades.js'\n\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web`\n",
    output:
      'import "../css/style.css";\nimport { anioActual } from "./utilidades.js";\n\ndocument.querySelector(".pie").textContent = `© ${anioActual()} Mi web`;\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./">Inicio</a>\n    <a href="servicios.html">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n',
    output:
      '<header class="cabecera">\n  <img\n    class="logo"\n    src="/src/assets/images/logo.png"\n    alt="Logo de Mi web"\n    width="64"\n    height="64"\n  />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./">Inicio</a>\n    <a href="servicios.html">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [injectHTML({ replace: { undefined: 'false' } }), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n",
    output:
      'import { defineConfig } from "vite";\nimport injectHTML from "vite-plugin-html-inject";\nimport { imagetools } from "vite-imagetools";\nimport { ViteImageOptimizer } from "vite-plugin-image-optimizer";\n\nexport default defineConfig({\n  base: "/mi-web/",\n  input: ["index.html", "servicios.html"],\n  plugins: [\n    injectHTML({ replace: { undefined: "false" } }),\n    imagetools(),\n    ViteImageOptimizer({ jpg: { quality: 75 } }),\n  ],\n});\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
    output:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load\n          src="src/partials/servicio.html"\n          titulo="Diseño web"\n          texto="Páginas claras y rápidas."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Formación"\n          texto="Cursos prácticos de Vite."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Publicación"\n          texto="Tu web en GitHub Pages."\n        />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./" aria-current="{=$inicio}">Inicio</a>\n    <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n',
    output:
      '<header class="cabecera">\n  <img\n    class="logo"\n    src="/src/assets/images/logo.png"\n    alt="Logo de Mi web"\n    width="64"\n    height="64"\n  />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./" aria-current="{=$inicio}">Inicio</a>\n    <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>\n    <a href="#contacto">Contacto</a>\n  </nav>\n</header>\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import '../css/style.css'\nimport { saludar, anioActual } from './utilidades.js'\nimport portada from '../assets/images/portada.jpg'\nimport portadaWebp from '../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset'\n\ndocument.querySelector('#app').innerHTML = `\n  <picture>\n    <source srcset=\"${portadaWebp}\" sizes=\"(min-width: 48rem) 48rem, 100vw\" type=\"image/webp\" />\n    <img class=\"portada\" src=\"${portada}\" alt=\"Atardecer sobre unas colinas\" width=\"1600\" height=\"900\" />\n  </picture>\n  <h2>${saludar('visitante')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por \"development\" o \"production\"\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log('Estás en desarrollo:', import.meta.url)\n}\n\ndocument.querySelector('a[href=\"#contacto\"]').addEventListener('click', async () => {\n  const { mostrarContacto } = await import('./contacto.js')\n  mostrarContacto(document.querySelector('#app'))\n})\n",
    output:
      'import "../css/style.css";\nimport { saludar, anioActual } from "./utilidades.js";\nimport portada from "../assets/images/portada.jpg";\nimport portadaWebp from "../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset";\n\ndocument.querySelector("#app").innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${saludar("visitante")}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`;\n\n// Vite sustituye import.meta.env.MODE por "development" o "production"\ndocument.querySelector(".pie").textContent =\n  `© ${anioActual()} Mi web · ${import.meta.env.MODE}`;\n\nif (import.meta.env.DEV) {\n  console.log("Estás en desarrollo:", import.meta.url);\n}\n\ndocument\n  .querySelector(\'a[href="#contacto"]\')\n  .addEventListener("click", async () => {\n    const { mostrarContacto } = await import("./contacto.js");\n    mostrarContacto(document.querySelector("#app"));\n  });\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import js from '@eslint/js'\nimport globals from 'globals'\nimport { defineConfig, globalIgnores } from 'eslint/config'\n\nexport default defineConfig([\n  // dist/ es código generado por Vite: no se revisa\n  globalIgnores(['dist']),\n  {\n    files: ['**/*.js'],\n    plugins: { js },\n    extends: ['js/recommended'],\n    // El código se ejecuta en el navegador: document, window… existen\n    languageOptions: { globals: globals.browser },\n  },\n])\n",
    output:
      'import js from "@eslint/js";\nimport globals from "globals";\nimport { defineConfig, globalIgnores } from "eslint/config";\n\nexport default defineConfig([\n  // dist/ es código generado por Vite: no se revisa\n  globalIgnores(["dist"]),\n  {\n    files: ["**/*.js"],\n    plugins: { js },\n    extends: ["js/recommended"],\n    // El código se ejecuta en el navegador: document, window… existen\n    languageOptions: { globals: globals.browser },\n  },\n]);\n',
  },
  {
    options: 'printWidth=100,semi=false,singleQuote=true',
    parser: 'css',
    input:
      ':root {\n  --color-texto: #1d1b3a;\n  --color-acento: #c2410c;\n  --fondo: #f7f6fb;\n}\n\n* {\n  box-sizing: border-box;\n}\n\nbody {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  line-height: 1.5;\n  color: var(--color-texto);\n  background: var(--fondo);\n}\n\n.cabecera {\n  padding: 2rem 1.5rem;\n  color: #fff;\n  background: var(--color-acento);\n}\n\n.cabecera h1 {\n  margin: 0;\n}\n\n.logo {\n  display: block;\n  margin-bottom: 0.5rem;\n}\n\nmain {\n  max-width: 48rem;\n  margin: 0 auto;\n  padding: 1.5rem;\n}\n\n.pie {\n  padding: 1rem;\n  text-align: center;\n  color: #fff;\n  background: var(--color-texto);\n}\n\n.menu {\n  display: flex;\n  gap: 1rem;\n  margin-top: 1rem;\n  padding: 0.5rem 1rem;\n  border-radius: 0.5rem;\n  background: var(--color-texto);\n  backdrop-filter: blur(8px);\n  user-select: none;\n}\n\n@supports (backdrop-filter: blur(8px)) {\n  .menu {\n    background: rgb(255 255 255 / 0.15);\n  }\n}\n\n.menu a {\n  color: #fff;\n  text-decoration: none;\n}\n\n.portada {\n  display: block;\n  width: 100%;\n  height: auto;\n  border-radius: 0.5rem;\n}\n\n.servicios {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));\n  gap: 1rem;\n  padding: 0;\n  list-style: none;\n}\n\n.servicio {\n  padding: 1rem;\n  border-radius: 0.5rem;\n  background: #fff;\n  box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);\n}\n\n.servicio h3 {\n  margin: 0 0 0.5rem;\n  color: var(--color-acento);\n}\n\n.servicio p {\n  margin: 0;\n}\n\n.menu a[aria-current="page"] {\n  text-decoration: underline;\n  text-underline-offset: 0.25em;\n}\n',
    output:
      ":root {\n  --color-texto: #1d1b3a;\n  --color-acento: #c2410c;\n  --fondo: #f7f6fb;\n}\n\n* {\n  box-sizing: border-box;\n}\n\nbody {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  line-height: 1.5;\n  color: var(--color-texto);\n  background: var(--fondo);\n}\n\n.cabecera {\n  padding: 2rem 1.5rem;\n  color: #fff;\n  background: var(--color-acento);\n}\n\n.cabecera h1 {\n  margin: 0;\n}\n\n.logo {\n  display: block;\n  margin-bottom: 0.5rem;\n}\n\nmain {\n  max-width: 48rem;\n  margin: 0 auto;\n  padding: 1.5rem;\n}\n\n.pie {\n  padding: 1rem;\n  text-align: center;\n  color: #fff;\n  background: var(--color-texto);\n}\n\n.menu {\n  display: flex;\n  gap: 1rem;\n  margin-top: 1rem;\n  padding: 0.5rem 1rem;\n  border-radius: 0.5rem;\n  background: var(--color-texto);\n  backdrop-filter: blur(8px);\n  user-select: none;\n}\n\n@supports (backdrop-filter: blur(8px)) {\n  .menu {\n    background: rgb(255 255 255 / 0.15);\n  }\n}\n\n.menu a {\n  color: #fff;\n  text-decoration: none;\n}\n\n.portada {\n  display: block;\n  width: 100%;\n  height: auto;\n  border-radius: 0.5rem;\n}\n\n.servicios {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));\n  gap: 1rem;\n  padding: 0;\n  list-style: none;\n}\n\n.servicio {\n  padding: 1rem;\n  border-radius: 0.5rem;\n  background: #fff;\n  box-shadow: 0 1px 3px rgb(0 0 0 / 0.1);\n}\n\n.servicio h3 {\n  margin: 0 0 0.5rem;\n  color: var(--color-acento);\n}\n\n.servicio p {\n  margin: 0;\n}\n\n.menu a[aria-current='page'] {\n  text-decoration: underline;\n  text-underline-offset: 0.25em;\n}\n",
  },
  {
    options: 'printWidth=100,semi=false,singleQuote=true',
    parser: 'babel',
    input:
      "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [injectHTML({ replace: { undefined: 'false' } }), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n",
    output:
      "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html'],\n  plugins: [\n    injectHTML({ replace: { undefined: 'false' } }),\n    imagetools(),\n    ViteImageOptimizer({ jpg: { quality: 75 } }),\n  ],\n})\n",
  },
  {
    options: 'printWidth=100,semi=false,singleQuote=true',
    parser: 'html',
    input:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
    output:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load\n          src="src/partials/servicio.html"\n          titulo="Diseño web"\n          texto="Páginas claras y rápidas."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Formación"\n          texto="Cursos prácticos de Vite."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Publicación"\n          texto="Tu web en GitHub Pages."\n        />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      'import \'../css/style.css\'\nimport { saludar, anioActual, formatearPrecio } from \'./utilidades.js\'\nimport portada from \'../assets/images/portada.jpg\'\nimport portadaWebp from \'../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset\'\n\ndocument.querySelector(\'#app\').innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${saludar(\'visitante\')}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`\n\n// Vite sustituye import.meta.env.MODE por "development" o "production"\ndocument.querySelector(\'.pie\').textContent = `© ${anioActual()} Mi web · ${import.meta.env.MODE}`\n\nif (import.meta.env.DEV) {\n  console.log(\'Estás en desarrollo:\', import.meta.url)\n}\n',
    output:
      'import "../css/style.css";\nimport { saludar, anioActual, formatearPrecio } from "./utilidades.js";\nimport portada from "../assets/images/portada.jpg";\nimport portadaWebp from "../assets/images/portada.jpg?w=480;960;1600&format=webp&as=srcset";\n\ndocument.querySelector("#app").innerHTML = `\n  <picture>\n    <source srcset="${portadaWebp}" sizes="(min-width: 48rem) 48rem, 100vw" type="image/webp" />\n    <img class="portada" src="${portada}" alt="Atardecer sobre unas colinas" width="1600" height="900" />\n  </picture>\n  <h2>${saludar("visitante")}</h2>\n  <p>Este proyecto crece contigo en cada lección.</p>\n`;\n\n// Vite sustituye import.meta.env.MODE por "development" o "production"\ndocument.querySelector(".pie").textContent =\n  `© ${anioActual()} Mi web · ${import.meta.env.MODE}`;\n\nif (import.meta.env.DEV) {\n  console.log("Estás en desarrollo:", import.meta.url);\n}\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import '../css/style.css'\nimport { anioActual } from './utilidades.js'\nimport { mostrarContacto } from './contacto.js'\n\nmostrarContacto(document.querySelector('#app'))\n\ndocument.querySelector('.pie').textContent = `© ${anioActual()} Mi web`\n",
    output:
      'import "../css/style.css";\nimport { anioActual } from "./utilidades.js";\nimport { mostrarContacto } from "./contacto.js";\n\nmostrarContacto(document.querySelector("#app"));\n\ndocument.querySelector(".pie").textContent = `© ${anioActual()} Mi web`;\n',
  },
  {
    options: 'default',
    parser: 'babel',
    input:
      "import { defineConfig } from 'vite'\nimport injectHTML from 'vite-plugin-html-inject'\nimport { imagetools } from 'vite-imagetools'\nimport { ViteImageOptimizer } from 'vite-plugin-image-optimizer'\n\nexport default defineConfig({\n  base: '/mi-web/',\n  input: ['index.html', 'servicios.html', 'contacto.html'],\n  plugins: [injectHTML({ replace: { undefined: 'false' } }), imagetools(), ViteImageOptimizer({ jpg: { quality: 75 } })],\n})\n",
    output:
      'import { defineConfig } from "vite";\nimport injectHTML from "vite-plugin-html-inject";\nimport { imagetools } from "vite-imagetools";\nimport { ViteImageOptimizer } from "vite-plugin-image-optimizer";\n\nexport default defineConfig({\n  base: "/mi-web/",\n  input: ["index.html", "servicios.html", "contacto.html"],\n  plugins: [\n    injectHTML({ replace: { undefined: "false" } }),\n    imagetools(),\n    ViteImageOptimizer({ jpg: { quality: 75 } }),\n  ],\n});\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<header class="cabecera">\n  <img class="logo" src="/src/assets/images/logo.png" alt="Logo de Mi web" width="64" height="64" />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./" aria-current="{=$inicio}">Inicio</a>\n    <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>\n    <a href="contacto.html" aria-current="{=$contacto}">Contacto</a>\n  </nav>\n</header>\n',
    output:
      '<header class="cabecera">\n  <img\n    class="logo"\n    src="/src/assets/images/logo.png"\n    alt="Logo de Mi web"\n    width="64"\n    height="64"\n  />\n  <h1>Mi web</h1>\n  <p>Aprendiendo Vite paso a paso</p>\n  <nav class="menu" aria-label="Principal">\n    <a href="./" aria-current="{=$inicio}">Inicio</a>\n    <a href="servicios.html" aria-current="{=$servicios}">Servicios</a>\n    <a href="contacto.html" aria-current="{=$contacto}">Contacto</a>\n  </nav>\n</header>\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Mi web: un proyecto hecho con Vite paso a paso, desde la primera página hasta la publicación." />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" inicio="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n',
    output:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta\n      name="description"\n      content="Mi web: un proyecto hecho con Vite paso a paso, desde la primera página hasta la publicación."\n    />\n    <title>Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" inicio="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/main.js"></script>\n  </body>\n</html>\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Servicios de Mi web: diseño web, formación en Vite y publicación en GitHub Pages." />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load src="src/partials/servicio.html" titulo="Diseño web" texto="Páginas claras y rápidas." />\n        <load src="src/partials/servicio.html" titulo="Formación" texto="Cursos prácticos de Vite." />\n        <load src="src/partials/servicio.html" titulo="Publicación" texto="Tu web en GitHub Pages." />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
    output:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta\n      name="description"\n      content="Servicios de Mi web: diseño web, formación en Vite y publicación en GitHub Pages."\n    />\n    <title>Servicios · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" servicios="page" />\n    <main>\n      <h2>Servicios</h2>\n      <ul class="servicios">\n        <load\n          src="src/partials/servicio.html"\n          titulo="Diseño web"\n          texto="Páginas claras y rápidas."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Formación"\n          texto="Cursos prácticos de Vite."\n        />\n        <load\n          src="src/partials/servicio.html"\n          titulo="Publicación"\n          texto="Tu web en GitHub Pages."\n        />\n      </ul>\n    </main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/servicios.js"></script>\n  </body>\n</html>\n',
  },
  {
    options: 'default',
    parser: 'html',
    input:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta name="description" content="Escríbenos desde el formulario de contacto de Mi web." />\n    <title>Contacto · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" contacto="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/pagina-contacto.js"></script>\n  </body>\n</html>\n',
    output:
      '<!doctype html>\n<html lang="es">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <meta\n      name="description"\n      content="Escríbenos desde el formulario de contacto de Mi web."\n    />\n    <title>Contacto · Mi web</title>\n  </head>\n  <body>\n    <load src="src/partials/cabecera.html" contacto="page" />\n    <main id="app"></main>\n    <load src="src/partials/pie.html" />\n    <script type="module" src="/src/js/pagina-contacto.js"></script>\n  </body>\n</html>\n',
  },
]

/** Huellas (opciones|analizador|hash|longitud) de textos que Prettier deja igual */
export const PRETTIER_UNCHANGED: string[] = [
  'default|babel|01708c09|147',
  'default|babel|07db3e5b|246',
  'default|babel|098b5925|401',
  'default|babel|2d5ad5a1|445',
  'default|babel|6c05354a|453',
  'default|babel|7ff2fe95|89',
  'default|babel|8b3a3b3e|436',
  'default|babel|be2d59bc|1085',
  'default|babel|be5b7e84|870',
  'default|babel|dadf211f|1068',
  'default|babel|e70e4209|311',
  'default|babel|e9a61892|445',
  'default|css|04af9aba|1390',
  'default|css|9dc9412e|1487',
  'default|html|2e8fac73|968',
  'default|html|346f2d7d|431',
  'default|html|4af80955|598',
  'default|html|4b02bbb7|376',
  'default|html|52059e7b|1108',
  'default|html|782bc703|448',
  'default|html|7886dd86|951',
  'default|html|83694368|462',
  'default|html|88c6b1b7|614',
  'default|html|9786d923|371',
  'default|html|b4df149d|463',
  'default|html|b87c0b98|69',
  'default|html|d3cb7da0|44',
  'default|html|edf4b7a1|486',
  'default|json|02ba145c|568',
  'default|json|523789ce|592',
  'default|json|9aac3e59|618',
  'default|json|d0ee94c2|196',
  'default|json|f8128c6c|486',
  'default|yaml|cf14868c|1298',
  'printWidth=100,semi=false,singleQuote=true|babel|04206057|1044',
  'printWidth=100,semi=false,singleQuote=true|babel|0b4a0750|310',
  'printWidth=100,semi=false,singleQuote=true|babel|121b028b|431',
  'printWidth=100,semi=false,singleQuote=true|babel|5f8d8290|1065',
  'printWidth=100,semi=false,singleQuote=true|babel|6791f75d|87',
  'printWidth=100,semi=false,singleQuote=true|babel|6f780208|505',
  'printWidth=100,semi=false,singleQuote=true|babel|c80bb48f|431',
  'printWidth=100,semi=false,singleQuote=true|babel|db2d9102|144',
  'printWidth=100,semi=false,singleQuote=true|babel|eaf0d6bf|441',
  'printWidth=100,semi=false,singleQuote=true|babel|f16592f2|1018',
  'printWidth=100,semi=false,singleQuote=true|css|12060c9c|1480',
  'printWidth=100,semi=false,singleQuote=true|css|e4e28274|1487',
  'printWidth=100,semi=false,singleQuote=true|html|2e8fac73|968',
  'printWidth=100,semi=false,singleQuote=true|html|83694368|462',
  'printWidth=100,semi=false,singleQuote=true|html|8a047675|409',
  'printWidth=100,semi=false,singleQuote=true|html|9dfd9f68|1059',
  'printWidth=100,semi=false,singleQuote=true|html|b87c0b98|69',
  'printWidth=100,semi=false,singleQuote=true|html|c7f238df|553',
  'printWidth=100,semi=false,singleQuote=true|html|d3cb7da0|44',
  'printWidth=100,semi=false,singleQuote=true|json|47f21d19|824',
  'printWidth=100,semi=false,singleQuote=true|json|67d10162|654',
  'printWidth=100,semi=false,singleQuote=true|json|7236587f|677',
  'printWidth=100,semi=false,singleQuote=true|json|753a6596|64',
  'printWidth=100,semi=false,singleQuote=true|json|9aac3e59|618',
  'printWidth=100,semi=false,singleQuote=true|json|a0fb48e8|701',
  'printWidth=100,semi=false,singleQuote=true|json|d0ee94c2|196',
  'printWidth=100,semi=false,singleQuote=true|json|d81d72ad|731',
  'printWidth=100,semi=false,singleQuote=true|json|ddcab78b|866',
  'printWidth=100,semi=false,singleQuote=true|yaml|3e718270|1410',
  'printWidth=100,semi=false,singleQuote=true|yaml|834a64b4|1298',
]
